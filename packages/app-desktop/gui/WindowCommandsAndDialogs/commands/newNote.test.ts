import { createNoteInNotesRoot, runtime } from './newNote';
import { setupDatabaseAndSynchronizer, switchClient } from '@joplin/lib/testing/test-utils';
import Note from '@joplin/lib/models/Note';
import Folder from '@joplin/lib/models/Folder';
import Setting from '@joplin/lib/models/Setting';
import { utils as commandServiceUtils } from '@joplin/lib/services/CommandService';

describe('newNote', () => {
	beforeEach(async () => {
		await setupDatabaseAndSynchronizer(1);
		await switchClient(1);
	});
	test.each([
		[null, null],
		['order', true],
		['order', false],
	])('should create a new note', async (sortOrderField: string, sortOrderReverse: boolean) => {
		// The command needs an active folder ID.
		const activeFolder = await Folder.save({ title: 'folder' });
		const initialNote = await Note.save({ title: 'test', parent_id: activeFolder.id });
		Setting.setValue('activeFolderId', activeFolder.id);
		Setting.setValue('notes.sortOrder.field', sortOrderField);
		Setting.setValue('notes.sortOrder.reverse', sortOrderReverse);

		await runtime().execute(null, 'test note', true);

		// Correct note should have been created
		const newNote = (await Note.loadByField('body', 'test note'));
		expect(newNote.body).toEqual('test note');
		expect(newNote.parent_id).toEqual(activeFolder.id);
		if (sortOrderField === 'order' && !!sortOrderReverse) {
			expect(newNote.order).toBeGreaterThanOrEqual(initialNote.order + Note.defaultIntevalBetweenNotes);
		} else if (sortOrderField === 'order' && !sortOrderReverse) {
			expect(newNote.order).toBeLessThanOrEqual(initialNote.order - Note.defaultIntevalBetweenNotes);
		} else {
			expect(newNote.order).toEqual(0);
		}
	});

	test('creates a note in the notes root, regardless of the active folder, then opens it', async () => {
		const rootFolder = await Folder.save({ title: 'Notes' });
		const activeFolder = await Folder.save({ title: 'Other folder' });
		Setting.setValue('localVault.rootFolderId', rootFolder.id);
		Setting.setValue('activeFolderId', activeFolder.id);

		const dispatch = jest.spyOn(commandServiceUtils.store, 'dispatch');
		try {
			const note = await createNoteInNotesRoot();

			expect(note.parent_id).toEqual(rootFolder.id);
			expect(dispatch).toHaveBeenCalledWith({
				type: 'FOLDER_AND_NOTE_SELECT',
				folderId: rootFolder.id,
				noteId: note.id,
			});
			expect(dispatch).toHaveBeenCalledWith({ type: 'NOTE_SORT' });
			expect(dispatch).toHaveBeenCalledWith({ type: 'MAIN_VIEW_SET', view: 'notes' });
		} finally {
			dispatch.mockRestore();
		}
	});
});
