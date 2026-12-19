import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Logger from '@joplin/utils/Logger';
import Note, { PreviewsOrder } from '@joplin/lib/models/Note';
import { FolderEntity, NoteEntity } from '@joplin/lib/services/database/types';
import { getTrashFolderId } from '@joplin/lib/services/trash';

const logger = Logger.create('useSidebarNotes');

interface Props {
	folders: FolderEntity[];
	collapsedFolderIds: string[];
	rootFolderId: string;
	notes: NoteEntity[];
	notesSource: string;
	selectedFolderId: string;
	notesParentType: string;
	notesOrder: PreviewsOrder[];
	uncompletedTodosOnTop: boolean;
	showCompletedTodos: boolean;
}

interface CacheEntry {
	noteCount: number;
	sortKey: string;
	notes: NoteEntity[];
}

const folderNoteCount = (folder: FolderEntity) => {
	return (folder as FolderEntity & { note_count?: number }).note_count ?? 0;
};

const useSidebarNotes = (props: Props) => {
	const [cache, setCache] = useState<Record<string, CacheEntry>>({});
	const [folderErrors, setFolderErrors] = useState<Record<string, boolean>>({});
	const [retryToken, setRetryToken] = useState(0);
	const cacheRef = useRef(cache);
	cacheRef.current = cache;
	const mountedRef = useRef(true);
	const inFlightKeys = useRef<Set<string>>(new Set());
	const requestIds = useRef<Record<string, number>>({});

	useEffect(() => {
		mountedRef.current = true;
		return () => {
			mountedRef.current = false;
		};
	}, []);

	const folderById = useMemo(() => {
		const output = new Map<string, FolderEntity>();
		for (const folder of props.folders) output.set(folder.id, folder);
		return output;
	}, [props.folders]);

	const sortKey = useMemo(() => {
		return JSON.stringify({
			order: props.notesOrder,
			uncompletedTodosOnTop: props.uncompletedTodosOnTop,
			showCompletedTodos: props.showCompletedTodos,
		});
	}, [props.notesOrder, props.uncompletedTodosOnTop, props.showCompletedTodos]);

	const notesSourceFolderId = useMemo(() => {
		if (!props.notesSource) return '';
		try {
			const parsed = JSON.parse(props.notesSource);
			return typeof parsed?.parentId === 'string' ? parsed.parentId : '';
		} catch {
			return '';
		}
	}, [props.notesSource]);

	const selectedFolderId = props.notesParentType === 'Folder' && props.selectedFolderId === notesSourceFolderId ? props.selectedFolderId : '';

	const expandedVisibleFolderIds = useMemo(() => {
		const collapsed = new Set(props.collapsedFolderIds);
		const output: string[] = [];

		for (const folder of props.folders) {
			if (collapsed.has(folder.id)) continue;

			let current: FolderEntity = folder;
			let visible = true;
			const visited = new Set<string>();
			while (current && !visited.has(current.id)) {
				visited.add(current.id);
				if (collapsed.has(current.id)) {
					visible = false;
					break;
				}

				if (current.id === props.rootFolderId || current.id === getTrashFolderId()) break;

				const parentId = current.parent_id || props.rootFolderId;
				if (!parentId) break;
				current = folderById.get(parentId);
			}

			if (visible) output.push(folder.id);
		}

		return output;
	}, [props.folders, props.collapsedFolderIds, props.rootFolderId, folderById]);

	useEffect(() => {
		if (!selectedFolderId) return;

		const noteCount = folderNoteCount(folderById.get(selectedFolderId));
		setCache(previous => {
			const existing = previous[selectedFolderId];
			if (existing && existing.noteCount === noteCount && existing.sortKey === sortKey && existing.notes === props.notes) {
				return previous;
			}

			return {
				...previous,
				[selectedFolderId]: { noteCount, sortKey, notes: props.notes },
			};
		});
	}, [selectedFolderId, folderById, sortKey, props.notes]);

	useEffect(() => {
		for (const folderId of expandedVisibleFolderIds) {
			if (folderId === selectedFolderId) continue;

			const noteCount = folderNoteCount(folderById.get(folderId));
			const cached = cacheRef.current[folderId];
			if (cached && cached.noteCount === noteCount && cached.sortKey === sortKey) continue;

			const requestKey = `${folderId}|${noteCount}|${sortKey}|${retryToken}`;
			if (inFlightKeys.current.has(requestKey)) continue;
			inFlightKeys.current.add(requestKey);

			const requestId = (requestIds.current[folderId] ?? 0) + 1;
			requestIds.current[folderId] = requestId;

			void (async () => {
				try {
					const notes = await Note.previews(folderId, {
						order: props.notesOrder,
						uncompletedTodosOnTop: props.uncompletedTodosOnTop,
						showCompletedTodos: props.showCompletedTodos,
					});

					if (!mountedRef.current || requestIds.current[folderId] !== requestId) return;

					cacheRef.current = {
						...cacheRef.current,
						[folderId]: { noteCount, sortKey, notes },
					};
					setCache(cacheRef.current);
					setFolderErrors(previous => {
						if (!previous[folderId]) return previous;
						const next = { ...previous };
						delete next[folderId];
						return next;
					});
				} catch (error) {
					logger.warn(`Could not load notes for folder ${folderId}:`, error);
					if (mountedRef.current && requestIds.current[folderId] === requestId) {
						setFolderErrors(previous => ({ ...previous, [folderId]: true }));
					}
				} finally {
					inFlightKeys.current.delete(requestKey);
				}
			})();
		}
	}, [expandedVisibleFolderIds, selectedFolderId, folderById, sortKey, props.notesOrder, props.uncompletedTodosOnTop, props.showCompletedTodos, retryToken]);

	const invalidateFolder = useCallback((folderId: string) => {
		setCache(previous => {
			if (!previous[folderId]) return previous;
			const next = { ...previous };
			delete next[folderId];
			return next;
		});
	}, []);

	const retryFolder = useCallback((folderId: string) => {
		setFolderErrors(previous => {
			if (!previous[folderId]) return previous;
			const next = { ...previous };
			delete next[folderId];
			return next;
		});
		invalidateFolder(folderId);
		setRetryToken(token => token + 1);
	}, [invalidateFolder]);

	const refreshFolder = useCallback((folderId: string) => {
		invalidateFolder(folderId);
		setRetryToken(token => token + 1);
	}, [invalidateFolder]);

	const notesByFolder = useMemo(() => {
		const output: Record<string, NoteEntity[]> = {};

		for (const [folderId, entry] of Object.entries(cache)) {
			const folder = folderById.get(folderId);
			if (!folder) continue;
			if (entry.noteCount !== folderNoteCount(folder) || entry.sortKey !== sortKey) continue;
			output[folderId] = entry.notes;
		}

		if (selectedFolderId) output[selectedFolderId] = props.notes;

		return output;
	}, [cache, folderById, sortKey, selectedFolderId, props.notes]);

	const allNotes = useMemo(() => {
		const notesById = new Map<string, NoteEntity>();
		for (const notes of Object.values(notesByFolder)) {
			for (const note of notes) notesById.set(note.id, note);
		}
		return Array.from(notesById.values());
	}, [notesByFolder]);

	return { notesByFolder, allNotes, folderErrors, retryFolder, refreshFolder };
};

export default useSidebarNotes;
