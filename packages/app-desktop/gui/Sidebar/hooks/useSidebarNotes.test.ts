import { act, renderHook, waitFor } from '@testing-library/react';
import Note, { PreviewsOrder } from '@joplin/lib/models/Note';
import { FolderEntity, NoteEntity } from '@joplin/lib/services/database/types';
import useSidebarNotes from './useSidebarNotes';
import { getTrashFolderId } from '@joplin/lib/services/trash';

const makeFolder = (id: string, parentId: string, noteCount: number): FolderEntity => {
	return { id, title: id, parent_id: parentId, note_count: noteCount, deleted_time: 0 } as FolderEntity;
};

const makeNote = (id: string, parentId: string): NoteEntity => {
	return { id, title: id, parent_id: parentId, is_todo: 0, deleted_time: 0 } as NoteEntity;
};

describe('useSidebarNotes', () => {
	afterEach(() => {
		jest.restoreAllMocks();
	});

	test('loads notes for expanded folders and uses the selected folder notes directly', async () => {
		const rootFolder = makeFolder('root', '', 1);
		const childFolder = makeFolder('child', 'root', 1);
		const rootNote = makeNote('root-note', 'root');
		const childNote = makeNote('child-note', 'child');

		const previews = jest.spyOn(Note, 'previews').mockImplementation(async folderId => {
			return folderId === 'child' ? [childNote] : [rootNote];
		});

		const props = {
			folders: [rootFolder, childFolder],
			collapsedFolderIds: ['child'],
			rootFolderId: 'root',
			notes: [rootNote],
			notesSource: JSON.stringify({ parentId: 'root' }),
			selectedFolderId: 'root',
			notesParentType: 'Folder',
			notesOrder: [{ by: 'title', dir: 'ASC' }] as PreviewsOrder[],
			uncompletedTodosOnTop: false,
			showCompletedTodos: true,
		};

		const { result, rerender } = renderHook(currentProps => useSidebarNotes(currentProps), { initialProps: props });

		expect(result.current.notesByFolder.root).toEqual([rootNote]);
		expect(previews).not.toHaveBeenCalled();

		rerender({ ...props, collapsedFolderIds: [] });

		await waitFor(() => expect(result.current.notesByFolder.child).toEqual([childNote]));
		expect(previews).toHaveBeenCalledWith('child', expect.objectContaining({
			order: props.notesOrder,
			showCompletedTodos: true,
			uncompletedTodosOnTop: false,
		}));
		expect(result.current.notesByFolder.root).toEqual([rootNote]);
	});

	test('loads trash notes even when the notes root is collapsed', async () => {
		const rootFolder = makeFolder('root', '', 1);
		const trashFolder = makeFolder(getTrashFolderId(), '', 1);
		const trashNote = makeNote('trash-note', getTrashFolderId());

		jest.spyOn(Note, 'previews').mockResolvedValue([trashNote]);

		const props = {
			folders: [rootFolder, trashFolder],
			collapsedFolderIds: ['root'],
			rootFolderId: 'root',
			notes: [] as NoteEntity[],
			notesSource: '',
			selectedFolderId: '',
			notesParentType: 'Folder',
			notesOrder: [{ by: 'title', dir: 'ASC' }] as PreviewsOrder[],
			uncompletedTodosOnTop: false,
			showCompletedTodos: true,
		};

		const { result } = renderHook(currentProps => useSidebarNotes(currentProps), { initialProps: props });

		await waitFor(() => expect(result.current.notesByFolder[getTrashFolderId()]).toEqual([trashNote]));
	});

	test('reports folder load errors and retries on request', async () => {
		const rootFolder = makeFolder('root', '', 1);
		const childFolder = makeFolder('child', 'root', 1);
		const childNote = makeNote('child-note', 'child');

		const previews = jest.spyOn(Note, 'previews')
			.mockRejectedValueOnce(new Error('Could not load notes'))
			.mockResolvedValueOnce([childNote]);

		const props = {
			folders: [rootFolder, childFolder],
			collapsedFolderIds: [] as string[],
			rootFolderId: 'root',
			notes: [] as NoteEntity[],
			notesSource: JSON.stringify({ parentId: 'root' }),
			selectedFolderId: 'root',
			notesParentType: 'Folder',
			notesOrder: [{ by: 'title', dir: 'ASC' }] as PreviewsOrder[],
			uncompletedTodosOnTop: false,
			showCompletedTodos: true,
		};

		const { result } = renderHook(currentProps => useSidebarNotes(currentProps), { initialProps: props });

		await waitFor(() => expect(result.current.folderErrors.child).toBe(true));
		expect(previews).toHaveBeenCalledTimes(1);

		act(() => result.current.retryFolder('child'));

		await waitFor(() => expect(result.current.notesByFolder.child).toEqual([childNote]));
		expect(result.current.folderErrors.child).toBeUndefined();
		expect(previews).toHaveBeenCalledTimes(2);
	});

	test('refreshes a cached folder after its notes have been reordered', async () => {
		const rootFolder = makeFolder('root', '', 1);
		const childFolder = makeFolder('child', 'root', 2);
		const firstChildNote = makeNote('first-child-note', 'child');
		const secondChildNote = makeNote('second-child-note', 'child');
		const previews = jest.spyOn(Note, 'previews')
			.mockResolvedValueOnce([firstChildNote, secondChildNote])
			.mockResolvedValueOnce([secondChildNote, firstChildNote]);

		const props = {
			folders: [rootFolder, childFolder],
			collapsedFolderIds: [] as string[],
			rootFolderId: 'root',
			notes: [] as NoteEntity[],
			notesSource: JSON.stringify({ parentId: 'root' }),
			selectedFolderId: 'root',
			notesParentType: 'Folder',
			notesOrder: [{ by: 'order', dir: 'DESC' }] as PreviewsOrder[],
			uncompletedTodosOnTop: false,
			showCompletedTodos: true,
		};

		const { result } = renderHook(currentProps => useSidebarNotes(currentProps), { initialProps: props });
		await waitFor(() => expect(result.current.notesByFolder.child).toEqual([firstChildNote, secondChildNote]));

		act(() => result.current.refreshFolder('child'));

		await waitFor(() => expect(result.current.notesByFolder.child).toEqual([secondChildNote, firstChildNote]));
		expect(previews).toHaveBeenCalledTimes(2);
	});
});
