import Setting from '@joplin/lib/models/Setting';

const settingKey = 'notes.recentNoteIds';
const maxEntries = 20;

export default class RecentNotesService {
	public static noteIds(): string[] {
		const raw = Setting.value(settingKey);
		try {
			const parsed = JSON.parse(raw);
			if (!Array.isArray(parsed)) return [];
			return parsed.filter((id): id is string => typeof id === 'string' && id.length > 0);
		} catch {
			return [];
		}
	}

	public static record(noteId: string) {
		if (!noteId) return;

		const previous = this.noteIds();
		if (previous[0] === noteId) return;

		const updated = [noteId, ...previous.filter(id => id !== noteId)].slice(0, maxEntries);
		Setting.setValue(settingKey, JSON.stringify(updated));
	}
}
