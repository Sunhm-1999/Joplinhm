import { MarkupLanguage } from '@joplin/renderer';
import Note from '@joplin/lib/models/Note';
import { _ } from '@joplin/lib/locale';
import shim, { ToastType } from '@joplin/lib/shim';
import { utils } from '@joplin/lib/services/CommandService';
import bridge from '../bridge';
import { cloudSafeFileName } from './CloudPathUtils';

export default async function uploadNotesToCloud(noteIds: string[]) {
	for (const noteId of noteIds) {
		let note;
		try {
			note = await Note.load(noteId);
		} catch (error) {
			await shim.showErrorDialog(_('Failed to upload to cloud: %s', error.message));
			continue;
		}

		if (!note || note.encryption_applied) continue;

		const extension = note.markup_language === MarkupLanguage.Html ? '.html' : '.md';
		const fileName = cloudSafeFileName(note.title, extension, _('Untitled'));
		const contentType = extension === '.html' ? 'text/html; charset=utf-8' : 'text/markdown; charset=utf-8';

		try {
			if (await bridge().cloudFileExists(fileName)) {
				const overwrite = bridge().showConfirmMessageBox(_('Cloud file "%s" already exists. Overwrite it?', fileName));
				if (!overwrite) continue;
			}

			await bridge().cloudUploadText(fileName, note.body ?? '', contentType);
			utils.store.dispatch({ type: 'CLOUD_DIRECTORY_VERSION_BUMP' });
			void shim.showToast(_('Uploaded "%s" to cloud directory', fileName), { type: ToastType.Success });
		} catch (error) {
			await shim.showErrorDialog(_('Failed to upload "%s" to cloud: %s', fileName, error.message));
		}
	}
}
