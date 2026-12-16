import * as React from 'react';
import { useCallback, useEffect, useState } from 'react';
import { connect } from 'react-redux';
import { Dispatch } from 'redux';
import { _ } from '@joplin/lib/locale';
import Folder from '@joplin/lib/models/Folder';
import BaseItem from '@joplin/lib/models/BaseItem';
import { ModelType } from '@joplin/lib/BaseModel';
import { NoteEntity } from '@joplin/lib/services/database/types';
import LocalVaultService from '@joplin/lib/services/localVault/LocalVaultService';
import CommandService from '@joplin/lib/services/CommandService';
import time from '@joplin/lib/time';
import { FileSystemItem, ImportModuleOutputFormat } from '@joplin/lib/services/interop/types';
import { basename } from '@joplin/lib/path-utils';
import bridge from '../../services/bridge';
import RecentNotesService from '../../services/recentNotes/RecentNotesService';
import { AppState } from '../../app.reducer';
import { createNoteInFolder } from '../WindowCommandsAndDialogs/commands/newNote';

const Menu = bridge().Menu;
const MenuItem = bridge().MenuItem;

interface Props {
	dispatch: Dispatch;
	folders: AppState['folders'];
}

const recentLimit = 10;

const HomePage: React.FC<Props> = props => {
	const [recentNotes, setRecentNotes] = useState<NoteEntity[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [isBusy, setIsBusy] = useState(false);

	const loadRecentNotes = useCallback(async () => {
		const ids = RecentNotesService.noteIds();
		const items = await BaseItem.loadItemsByIds(ids);
		const noteById: Record<string, NoteEntity> = {};
		for (const item of items) {
			if (item.type_ !== ModelType.Note) continue;
			noteById[item.id] = item as NoteEntity;
		}
		const notes = ids
			.map(id => noteById[id])
			.filter(note => !!note && !note.deleted_time && !note.is_conflict)
			.slice(0, recentLimit);
		setRecentNotes(notes);
		setIsLoading(false);
	}, []);

	useEffect(() => {
		void loadRecentNotes();
	}, [loadRecentNotes]);

	const rootFolderId = useCallback(async () => {
		return await LocalVaultService.instance().getRootFolderId();
	}, []);

	const createNewNote = useCallback(async () => {
		if (isBusy) return;
		setIsBusy(true);
		try {
			const folderId = await rootFolderId();
			if (!folderId) throw new Error(_('Could not find the notes root folder.'));
			const note = await createNoteInFolder(folderId, {});
			if (!note) throw new Error(_('Could not create the note.'));

			props.dispatch({
				type: 'FOLDER_AND_NOTE_SELECT',
				folderId,
				noteId: note.id,
			});
			props.dispatch({ type: 'NOTE_SORT' });
			props.dispatch({ type: 'MAIN_VIEW_SET', view: 'notes' });
		} catch (error) {
			bridge().showErrorMessageBox(error.message);
		} finally {
			setIsBusy(false);
		}
	}, [isBusy, props, rootFolderId]);

	const openNote = useCallback((note: NoteEntity) => {
		props.dispatch({
			type: 'FOLDER_AND_NOTE_SELECT',
			folderId: note.parent_id,
			noteId: note.id,
		});
		props.dispatch({ type: 'MAIN_VIEW_SET', view: 'notes' });
	}, [props]);

	const importMarkdown = useCallback(async (sourceType: 'file'|'folder') => {
		if (isBusy) return;
		setIsBusy(true);
		try {
			const folderId = await rootFolderId();
			if (!folderId) throw new Error(_('Could not find the notes root folder.'));

			const paths = await bridge().showOpenDialog(
				sourceType === 'file'
					? {
						properties: ['openFile'],
						filters: [{ name: _('Markdown'), extensions: ['md', 'markdown'] }],
					}
					: { properties: ['openDirectory', 'createDirectory'] },
			);
			if (!paths || !paths.length) return;
			const sourcePath = paths[0];

			let destinationFolderId = folderId;
			if (sourceType === 'folder') {
				const title = await Folder.findUniqueItemTitle(basename(sourcePath), folderId);
				const folder = await Folder.save({ title, parent_id: folderId });
				destinationFolderId = folder.id;
			}

			await CommandService.instance().execute('importFrom', {
				sourcePath,
				sourceType: sourceType === 'file' ? FileSystemItem.File : FileSystemItem.Directory,
				destinationFolderId,
				importFormat: 'md',
				outputFormat: ImportModuleOutputFormat.Markdown,
			});

			props.dispatch({ type: 'FOLDER_SELECT', id: destinationFolderId });
			props.dispatch({ type: 'MAIN_VIEW_SET', view: 'notes' });
		} catch (error) {
			bridge().showErrorMessageBox(error.message);
		} finally {
			setIsBusy(false);
		}
	}, [isBusy, props, rootFolderId]);

	const showImportMenu = useCallback((event: React.MouseEvent<HTMLButtonElement>) => {
		const menu = new Menu();
		menu.append(new MenuItem({
			label: _('Import markdown file'),
			click: () => { void importMarkdown('file'); },
		}));
		menu.append(new MenuItem({
			label: _('Import folder'),
			click: () => { void importMarkdown('folder'); },
		}));
		menu.popup({ window: bridge().activeWindow() });
		event.preventDefault();
	}, [importMarkdown]);

	const renderRecentNote = (note: NoteEntity) => {
		const location = Folder.folderPathString(props.folders, note.parent_id, 60) || _('Notes');
		const modifiedTime = note.user_updated_time || note.updated_time;

		return <button
			key={note.id}
			type="button"
			className="home-page-note"
			onClick={() => openNote(note)}
		>
			<span className="icon"><i className="far fa-file-alt" aria-hidden="true"/></span>
			<span className="title">{note.title || _('Untitled')}</span>
			<span className="location">{location}</span>
			<span className="modified">{modifiedTime ? time.formatMsToLocal(modifiedTime, 'YYYY-MM-DD HH:mm') : ''}</span>
		</button>;
	};

	return <div className="home-page">
		<div className="header">
			<h1>{_('Home')}</h1>
		</div>

		<div className="actions">
			<button type="button" className="action-card -new-note" onClick={() => { void createNewNote(); }} disabled={isBusy}>
				<span className="icon"><i className="fas fa-plus" aria-hidden="true"/></span>
				<span className="label">{_('New note')}</span>
				<span className="hint">{_('Create a note in the notes root directory')}</span>
			</button>
			<button type="button" className="action-card -import" onClick={showImportMenu} disabled={isBusy}>
				<span className="icon"><i className="fas fa-file-import" aria-hidden="true"/></span>
				<span className="label">{_('Import')}</span>
				<span className="hint">{_('Import markdown files or a folder')}</span>
			</button>
		</div>

		<div className="recent">
			<div className="recent-header">
				<h2>{_('Recently accessed')}</h2>
			</div>
			{isLoading ? (
				<div className="empty">{_('Loading...')}</div>
			) : recentNotes.length ? (
				<div className="recent-list">{recentNotes.map(renderRecentNote)}</div>
			) : (
				<div className="empty">
					<i className="far fa-clock" aria-hidden="true"/>
					<div>{_('No recently accessed notes')}</div>
				</div>
			)}
		</div>
	</div>;
};

const mapStateToProps = (state: AppState) => {
	return {
		folders: state.folders,
	};
};

export default connect(mapStateToProps)(HomePage);
