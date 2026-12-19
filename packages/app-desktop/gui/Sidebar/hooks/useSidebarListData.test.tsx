import { renderHook } from '@testing-library/react';
import { FolderEntity, NoteEntity, TagsWithNoteCountEntity } from '@joplin/lib/services/database/types';
import useSidebarListData from './useSidebarListData';
import { HeaderId, ListItem, ListItemType } from '../types';
import { getTrashFolderId } from '@joplin/lib/services/trash';

const makeFolder = (id: string, parentId: string, noteCount: number): FolderEntity => {
	return { id, title: id, parent_id: parentId, note_count: noteCount, deleted_time: 0 } as FolderEntity;
};

const makeNote = (id: string, parentId: string): NoteEntity => {
	return { id, title: id, parent_id: parentId, is_todo: 0, deleted_time: 0 } as NoteEntity;
};

const renderList = (collapsedFolderIds: string[], notesByFolder: Record<string, NoteEntity[]>, folders = [
	makeFolder('root', '', 3),
	makeFolder('child', 'root', 1),
	makeFolder('empty-child', 'root', 0),
]) => {
	const { result } = renderHook(() => useSidebarListData({
		tags: [] as TagsWithNoteCountEntity[],
		folders,
		collapsedFolderIds,
		tagHeaderIsExpanded: false,
		rootFolderId: 'root',
		notesByFolder,
	}));

	return result.current;
};

const summarize = (items: ListItem[]) => {
	return items
		.filter(item => item.kind === ListItemType.Folder || item.kind === ListItemType.Note)
		.map(item => {
			if (item.kind === ListItemType.Folder) return `${item.folder.id}:${item.hasChildren}`;
			return `note:${item.note.id}`;
		});
};

describe('useSidebarListData', () => {
	const notesByFolder = {
		root: [makeNote('note-root', 'root')],
		child: [makeNote('note-child', 'child')],
	};

	test('lists child folders before notes, and notes only when the folder is expanded', () => {
		expect(summarize(renderList([], notesByFolder))).toEqual([
			'root:true',
			'child:true',
			'note:note-child',
			'empty-child:false',
			'note:note-root',
		]);

		expect(summarize(renderList(['child'], notesByFolder))).toEqual([
			'root:true',
			'child:true',
			'empty-child:false',
			'note:note-root',
		]);

		expect(summarize(renderList(['root'], notesByFolder))).toEqual(['root:true']);
	});

	test('shows notes that were loaded even before a note count is available', () => {
		const notes = { root: [makeNote('note-root', 'root')], 'empty-child': [makeNote('note-empty-child', 'empty-child')] };
		expect(summarize(renderList([], notes))).toContain('empty-child:true');
		expect(summarize(renderList([], notes))).toContain('note:note-empty-child');
	});

	test('keeps the trash folder at the top level, after the notes root', () => {
		const folders = [
			makeFolder('root', '', 2),
			makeFolder('child', 'root', 1),
			makeFolder(getTrashFolderId(), '', 0),
		];
		const notes = {
			root: [makeNote('note-root', 'root')],
			child: [makeNote('note-child', 'child')],
		};
		expect(summarize(renderList([], notes, folders))).toEqual([
			'root:true',
			'child:true',
			'note:note-child',
			'note:note-root',
			`${getTrashFolderId()}:true`,
		]);
	});

	test('keeps the trash expandable before its notes have been loaded', () => {
		const folders = [
			makeFolder('root', '', 0),
			makeFolder(getTrashFolderId(), '', 0),
		];
		expect(summarize(renderList([getTrashFolderId()], {}, folders))).toEqual([
			'root:false',
			`${getTrashFolderId()}:true`,
		]);
	});

	test('starts the folder tree directly with the notes folder', () => {
		const items = renderList([], notesByFolder);
		expect(items[0]).toMatchObject({ kind: ListItemType.Folder, folder: { id: 'root' }, depth: 1 });
		expect(items.find(item => item.kind === ListItemType.Note && item.note.id === 'note-root')).toMatchObject({ depth: 2, folderId: 'root' });
		expect(items.some(item => item.kind === ListItemType.Header && item.id === HeaderId.FolderHeader)).toBe(false);
		expect(items.some(item => item.kind === ListItemType.Header && item.id === HeaderId.TagHeader)).toBe(true);
	});
});
