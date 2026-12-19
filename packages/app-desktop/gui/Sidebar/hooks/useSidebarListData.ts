import { useMemo } from 'react';
import { FolderListItem, HeaderId, HeaderListItem, ListItem, ListItemType, TagListItem } from '../types';
import { FolderEntity, NoteEntity, TagsWithNoteCountEntity } from '@joplin/lib/services/database/types';
import { buildFolderTree, renderTags } from '@joplin/lib/components/shared/side-menu-shared';
import { _ } from '@joplin/lib/locale';
import toggleHeader from './utils/toggleHeader';
import Folder from '@joplin/lib/models/Folder';
import Tag from '@joplin/lib/models/Tag';
import Note from '@joplin/lib/models/Note';
import { getTrashFolderId } from '@joplin/lib/services/trash';

interface Props {
	tags: TagsWithNoteCountEntity[];
	folders: FolderEntity[];
	collapsedFolderIds: string[];
	tagHeaderIsExpanded: boolean;
	rootFolderId: string;
	notesByFolder: Record<string, NoteEntity[]>;
	folderNoteErrors?: Record<string, boolean>;
}

const useSidebarListData = (props: Props): ListItem[] => {
	const tagItems = useMemo(() => {
		return renderTags<ListItem>(props.tags, (tag): TagListItem => {
			return {
				kind: ListItemType.Tag,
				label: Tag.displayTitle(tag),
				tag,
				key: tag.id,
				depth: 1,
				hasChildren: false,
			};
		});
	}, [props.tags]);

	const folderTree = useMemo(() => {
		if (!props.rootFolderId) return buildFolderTree(props.folders);

		const folders = props.folders.map(folder => {
			if (folder.id !== props.rootFolderId && !folder.parent_id && folder.id !== getTrashFolderId()) {
				return { ...folder, parent_id: props.rootFolderId };
			}
			return folder;
		});
		return buildFolderTree(folders);
	}, [props.folders, props.rootFolderId]);

	const folderItems = useMemo(() => {
		const items: ListItem[] = [];

		const addFolder = (folder: FolderEntity, depth: number) => {
			const childFolders = folderTree.parentIdToChildren.get(folder.id) ?? [];
			const folderNotes = props.notesByFolder[folder.id] ?? [];
			const noteCount = (folder as FolderEntity & { note_count?: number }).note_count ?? 0;
			// Deleted notes are excluded from note_count, so the trash must stay expandable
			// before its notes have been loaded.
			const hasChildren = folder.id === getTrashFolderId() || childFolders.length > 0 || folderNotes.length > 0 || noteCount > 0;

			const folderItem: FolderListItem = {
				kind: ListItemType.Folder,
				label: folder.id === props.rootFolderId ? _('Notes') : Folder.displayTitle(folder),
				folder,
				hasChildren,
				// There is no section header above the folder tree, so top-level
				// folders start at depth 1.
				depth: depth + 1,
				key: folder.id,
				noteLoadError: !!props.folderNoteErrors?.[folder.id],
			};
			items.push(folderItem);

			if (props.collapsedFolderIds.includes(folder.id)) return;

			for (const childFolder of childFolders) addFolder(childFolder, depth + 1);

			for (const note of folderNotes) {
				items.push({
					kind: ListItemType.Note,
					label: Note.displayTitle(note),
					note,
					folderId: folder.id,
					hasChildren: false,
					depth: depth + 2,
					key: note.id,
				});
			}
		};

		const rootFolders = folderTree.parentIdToChildren.get('') ?? [];
		for (const folder of rootFolders.filter(folder => folder.id !== getTrashFolderId())) addFolder(folder, 0);
		for (const folder of rootFolders.filter(folder => folder.id === getTrashFolderId())) addFolder(folder, 0);

		return items;
	}, [folderTree, props.collapsedFolderIds, props.notesByFolder, props.folderNoteErrors, props.rootFolderId]);

	return useMemo(() => {
		const tagsHeader: HeaderListItem = {
			kind: ListItemType.Header,
			label: _('Tags'),
			iconName: 'icon-tags',
			expanded: props.tagHeaderIsExpanded,
			id: HeaderId.TagHeader,
			key: HeaderId.TagHeader,
			onClick: toggleHeader,
			extraProps: { },
			supportsFolderDrop: false,
			depth: 1,
			hasChildren: tagItems.items.length > 0,
		};
		const tagsSectionContent: ListItem[] = props.tagHeaderIsExpanded ? tagItems.items : [];

		const items: ListItem[] = [
			...folderItems,
			{ kind: ListItemType.Spacer, label: '', key: 'after-folders-spacer', depth: 1, hasChildren: false },
			tagsHeader,
			...tagsSectionContent,
		];
		return items;
	}, [tagItems, folderItems, props.tagHeaderIsExpanded]);
};

export default useSidebarListData;
