import { setupDatabaseAndSynchronizer, switchClient } from '@joplin/lib/testing/test-utils';
import Setting from '@joplin/lib/models/Setting';
import RecentNotesService from './RecentNotesService';

describe('RecentNotesService', () => {
	beforeEach(async () => {
		await setupDatabaseAndSynchronizer(1);
		await switchClient(1);
		Setting.setValue('notes.recentNoteIds', '[]');
	});

	test('records notes in most-recent-first order without duplicates', () => {
		RecentNotesService.record('a');
		RecentNotesService.record('b');
		RecentNotesService.record('a');

		expect(RecentNotesService.noteIds()).toEqual(['a', 'b']);
	});

	test('keeps only the most recent 20 notes', () => {
		for (let i = 0; i < 25; i++) {
			RecentNotesService.record(`note-${i}`);
		}

		const ids = RecentNotesService.noteIds();
		expect(ids).toHaveLength(20);
		expect(ids[0]).toBe('note-24');
		expect(ids[19]).toBe('note-5');
	});

	test('ignores invalid stored data', () => {
		Setting.setValue('notes.recentNoteIds', 'not-json');
		expect(RecentNotesService.noteIds()).toEqual([]);

		Setting.setValue('notes.recentNoteIds', JSON.stringify(['a', 123, null]));
		expect(RecentNotesService.noteIds()).toEqual(['a']);
	});
});
