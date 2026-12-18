import NoteListUtils from './NoteListUtils';
import KeymapService from '@joplin/lib/services/KeymapService';
import menuCommandNames from '../menuCommandNames';
import { MenuItem as MenuItemType } from '@joplin/lib/services/commands/MenuUtils';
import initializeCommandService from '../../utils/initializeCommandService';
import { createAppDefaultWindowState } from '../../app.reducer';
import { setLocale } from '@joplin/lib/locale';
import LocalVaultService from '@joplin/lib/services/localVault/LocalVaultService';
import bridge from '../../services/bridge';
import { clipboard } from 'electron';
import { toSystemSlashes } from '@joplin/lib/path-utils';

type MenuItemWrapper = {
	value: MenuItemType;
};

jest.mock('../../services/bridge', () => {
	const bridge = {
		MenuItem: class MenuItem {
			public value: MenuItemType;
			public constructor(value: MenuItemType) {
				this.value = value;
			}
		},
		Menu: class MockMenu {
			public items: string[] = [];
			public rawItems: MenuItemWrapper[] = [];
			public append(item: MenuItemWrapper) {
				const identifier = item.value.id ? item.value.id : (
					item.value.label ? item.value.label : item.value.type
				);
				this.items.push(identifier);
				this.rawItems.push(item);
			}
		},
		showItemInFolder: jest.fn(),
	};

	return {
		__esModule: true,
		default: () => bridge,
	};
});

jest.mock('electron', () => ({
	clipboard: { writeText: jest.fn() },
}));

const mockDispatch = jest.fn();

describe('NoteListUtils', () => {

	beforeEach(() => {
		setLocale('en_US');
		const mockStore = {
			getState: () => {
				return {
					...createAppDefaultWindowState(),
					settings: {},
				};
			},
		};

		initializeCommandService(mockStore, false);
		const keymapService = KeymapService.instance();
		keymapService.initialize(menuCommandNames());
	});

	it('should show only trash menu options on deleted note', () => {
		const noteIds = ['noteId1'];
		const deletedNote = {
			id: 'noteId1',
			deleted_time: new Date().getTime(),
		};
		const menu = NoteListUtils.makeContextMenu(noteIds, {
			notes: [
				deletedNote,
			],
			dispatch: mockDispatch,
			watchedNoteFiles: [],
			plugins: {},
			inConflictFolder: false,
			customCss: '',
		});

		expect(menu.items).toEqual([
			'restoreNote',
			'permanentlyDeleteNote',
		]);
	});

	it('should show menu options for normal notes', () => {
		const noteIds = ['noteId1'];
		const normalNote = {
			id: 'noteId1',
		};
		const menu = NoteListUtils.makeContextMenu(noteIds, {
			notes: [
				normalNote,
			],
			dispatch: mockDispatch,
			watchedNoteFiles: [],
			plugins: {},
			inConflictFolder: false,
			customCss: '',
		});

		expect(menu.items).toEqual([
			'openNoteInNewWindow',
			'Open file folder',
			'separator',
			'setTags',
			'separator',
			'moveToFolder',
			'duplicateNote',
			'deleteNote',
			'separator',
			'Copy Markdown link',
			'Copy external link',
			'Copy file absolute path',
			'separator',
			'Upload to cloud',
			'separator',
			'Export',
		]);
	});

	it('should show options when more than one note is selected', () => {
		const noteIds = ['noteId1', 'noteId2'];
		const menu = NoteListUtils.makeContextMenu(noteIds, {
			notes: [
				{ id: 'noteId1' },
				{ id: 'noteId2' },
			],
			dispatch: mockDispatch,
			watchedNoteFiles: [],
			plugins: {},
			inConflictFolder: false,
			customCss: '',
		});

		expect(menu.items).toEqual([
			'setTags',
			'separator',
			'Switch to note type',
			'Switch to to-do type',
			'moveToFolder',
			'duplicateNote',
			'deleteNote',
			'separator',
			'Copy Markdown link',
			'separator',
			'Upload to cloud',
			'separator',
			'Export',
		]);
	});

	it('should hide all options for encrypted', () => {
		const noteIds = ['noteId1'];
		const encrypted = {
			id: 'noteId1',
			encryption_applied: 1,
		};
		const menu = NoteListUtils.makeContextMenu(noteIds, {
			notes: [
				encrypted,
			],
			dispatch: mockDispatch,
			watchedNoteFiles: [],
			plugins: {},
			inConflictFolder: false,
			customCss: '',
		});

		expect(menu.items).toEqual([]);
	});

	it('should open the folder containing the note file and copy its absolute path', () => {
		const getNoteFilePath = jest.spyOn(LocalVaultService.prototype, 'getNoteFilePath').mockReturnValue('/vault/Notebook/Note.md');
		const showItemInFolder = bridge().showItemInFolder as jest.Mock;
		showItemInFolder.mockClear();
		const writeText = clipboard.writeText as jest.Mock;
		writeText.mockClear();

		const menu = NoteListUtils.makeContextMenu(['noteId1'], {
			notes: [
				{ id: 'noteId1' },
			],
			dispatch: mockDispatch,
			watchedNoteFiles: [],
			plugins: {},
			inConflictFolder: false,
			customCss: '',
		});

		const rawItems = (menu as unknown as { rawItems: MenuItemWrapper[] }).rawItems;
		const openFileFolderItem = rawItems.find(item => item.value.label === 'Open file folder');
		expect(openFileFolderItem).toBeTruthy();
		openFileFolderItem.value.click?.();

		expect(getNoteFilePath).toHaveBeenCalledWith('noteId1');
		expect(showItemInFolder).toHaveBeenCalledWith('/vault/Notebook/Note.md');

		const copyFileAbsolutePathItem = rawItems.find(item => item.value.label === 'Copy file absolute path');
		expect(copyFileAbsolutePathItem).toBeTruthy();
		copyFileAbsolutePathItem.value.click?.();

		expect(writeText).toHaveBeenCalledWith(toSystemSlashes('/vault/Notebook/Note.md'));
		getNoteFilePath.mockRestore();
	});
});
