import { utils, CommandRuntime, CommandDeclaration, CommandContext } from '@joplin/lib/services/CommandService';
import { _ } from '@joplin/lib/locale';
import Note from '@joplin/lib/models/Note';
import Folder from '@joplin/lib/models/Folder';
import Setting from '@joplin/lib/models/Setting';
import { NoteEntity } from '@joplin/lib/services/database/types';
import LocalVaultService from '@joplin/lib/services/localVault/LocalVaultService';

export const newNoteEnabledConditions = 'oneFolderSelected && selectedFolderIsValid && !inConflictFolder && !folderIsReadOnly && !folderIsTrash';

export interface CreateNoteOptions {
	body?: string;
	title?: string;
	isTodo?: boolean;
	updateGeolocation?: boolean;
}

export const createNoteInFolder = async (folderId: string, options: CreateNoteOptions = {}): Promise<NoteEntity | null> => {
	const folder = await Folder.load(folderId);
	if (!folder) return null;

	const defaultValues = Note.previewFieldsWithDefaultValues({ includeTimestamps: false });

	let order;
	if (Setting.value('notes.sortOrder.field') === 'order') {
		order = await Note.getNextOrderValue(folder.id);
	}

	const note = await Note.save({
		...defaultValues,
		parent_id: folder.id,
		is_todo: options.isTodo ? 1 : 0,
		body: options.body ?? '',
		...(options.title ? { title: options.title } : {}),
		...(order !== undefined ? { order } : {}),
	}, { provisional: true });

	if (options.updateGeolocation !== false) {
		void Note.updateGeolocation(note.id);
	}

	return note;
};

// Shared helper used by both `newNote` and any sibling commands that create
// a fresh, provisional note in the currently-active folder. Returns null if there's no valid
// active folder. Caller is responsible for telling the user the command
// was a no-op in that case (it's already gated by `newNoteEnabledConditions`
// in practice).
export const createNoteInActiveFolder = async (options: CreateNoteOptions = {}): Promise<NoteEntity | null> => {
	let folder = await Folder.getValidActiveFolder();
	if (!folder) {
		const rootFolderId = await LocalVaultService.instance().getRootFolderId();
		if (!rootFolderId) return null;
		folder = await Folder.load(rootFolderId);
	}
	if (!folder) return null;

	const note = await createNoteInFolder(folder.id, options);
	if (!note) return null;

	utils.store.dispatch({
		type: 'FOLDER_AND_NOTE_SELECT',
		folderId: folder.id,
		noteId: note.id,
	});

	// Immediately sort the note list so that the new note is positioned
	// correctly before scrolling to it.
	utils.store.dispatch({ type: 'NOTE_SORT' });

	return note;
};

export const createNoteInNotesRoot = async (options: CreateNoteOptions = {}): Promise<NoteEntity> => {
	const rootFolderId = await LocalVaultService.instance().getRootFolderId();
	if (!rootFolderId) throw new Error(_('Could not find the notes root folder.'));

	const note = await createNoteInFolder(rootFolderId, options);
	if (!note) throw new Error(_('Could not create the note.'));

	utils.store.dispatch({
		type: 'FOLDER_AND_NOTE_SELECT',
		folderId: rootFolderId,
		noteId: note.id,
	});
	utils.store.dispatch({ type: 'NOTE_SORT' });
	utils.store.dispatch({ type: 'MAIN_VIEW_SET', view: 'notes' });

	return note;
};

export const declaration: CommandDeclaration = {
	name: 'newNote',
	label: () => _('New note'),
	iconName: 'fa-file',
};

export const runtime = (): CommandRuntime => {
	return {
		execute: async (context: CommandContext, body = '', isTodo = false) => {
			const notesParentType = context?.state?.notesParentType;
			const useRootFolder = !!notesParentType && notesParentType !== 'Folder';

			if (useRootFolder) {
				const rootFolderId = await LocalVaultService.instance().getRootFolderId();
				if (!rootFolderId) return;
				const note = await createNoteInFolder(rootFolderId, { body, isTodo });
				if (!note) return;
				utils.store.dispatch({
					type: 'FOLDER_AND_NOTE_SELECT',
					folderId: rootFolderId,
					noteId: note.id,
				});
				utils.store.dispatch({ type: 'NOTE_SORT' });
			} else {
				await createNoteInActiveFolder({ body, isTodo });
			}

			utils.store.dispatch({ type: 'MAIN_VIEW_SET', view: 'notes' });
		},
		enabledCondition: newNoteEnabledConditions,
	};
};
