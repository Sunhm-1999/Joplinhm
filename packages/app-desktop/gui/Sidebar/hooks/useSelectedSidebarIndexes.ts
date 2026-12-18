import { useCallback, useEffect, useMemo, useState } from 'react';
import { ListItem, ListItemType } from '../types';
import { isFolderSelected, isTagSelected } from '@joplin/lib/components/shared/side-menu-shared';
import { Dispatch } from 'redux';
import { ALL_NOTES_FILTER_ID } from '@joplin/lib/reserved-ids';
import { MainView } from '../../../app.reducer';

type UpdateSelectedIndexOptions = { extend: boolean };

interface Props {
	dispatch: Dispatch;
	listItems: ListItem[];

	notesParentType: string;
	selectedTagId: string;
	selectedTagIds: string[];
	selectedFolderId: string;
	selectedFolderIds: string[];
	selectedNoteIds: string[];
	selectedSmartFilterId: string;
	mainView: MainView;
}

const useSelectedSidebarIndexes = (props: Props) => {
	const isNoteSelected = useCallback((item: ListItem) => {
		if (item.kind !== ListItemType.Note) return false;

		return props.mainView === 'notes'
			&& props.selectedNoteIds.includes(item.note.id)
			&& (props.notesParentType !== 'Folder' || item.note.parent_id === props.selectedFolderId);
	}, [props.mainView, props.selectedNoteIds, props.notesParentType, props.selectedFolderId]);

	const folderHasVisibleSelectedNote = useCallback((folderId: string) => {
		if (props.mainView !== 'notes' || props.notesParentType !== 'Folder' || props.selectedFolderId !== folderId) return false;

		return props.listItems.some(item => {
			return item.kind === ListItemType.Note
				&& item.note.parent_id === folderId
				&& props.selectedNoteIds.includes(item.note.id);
		});
	}, [props.mainView, props.notesParentType, props.selectedFolderId, props.listItems, props.selectedNoteIds]);

	const isIndexInSelection = useCallback((index: number) => {
		const listItem = props.listItems[index];

		let selected = false;
		if (listItem.kind === ListItemType.AllNotes) {
			selected = props.mainView === 'notes' && props.selectedSmartFilterId === ALL_NOTES_FILTER_ID && props.notesParentType === 'SmartFilter';
		} else if (listItem.kind === ListItemType.Header || listItem.kind === ListItemType.Spacer) {
			selected = false;
		} else if (listItem.kind === ListItemType.Folder) {
			selected = props.mainView === 'notes' && !folderHasVisibleSelectedNote(listItem.folder.id) && isFolderSelected(listItem.folder, {
				selectedFolderIds: props.selectedFolderIds,
				notesParentType: props.notesParentType,
			});
		} else if (listItem.kind === ListItemType.Tag) {
			selected = props.mainView === 'notes' && isTagSelected(listItem.tag, { selectedTagIds: props.selectedTagIds, notesParentType: props.notesParentType });
		} else if (listItem.kind === ListItemType.Note) {
			selected = isNoteSelected(listItem);
		} else {
			const exhaustivenessCheck: never = listItem;
			return exhaustivenessCheck;
		}

		return selected;
	}, [props.listItems, props.selectedFolderIds, props.selectedTagIds, props.selectedSmartFilterId, props.notesParentType, props.mainView, folderHasVisibleSelectedNote, isNoteSelected]);

	const isIndexPrimarySelected = useCallback((index: number) => {
		const listItem = props.listItems[index];

		if (listItem.kind === ListItemType.Folder) {
			return props.mainView === 'notes' && !folderHasVisibleSelectedNote(listItem.folder.id) && isFolderSelected(listItem.folder, {
				selectedFolderIds: [props.selectedFolderId],
				notesParentType: props.notesParentType,
			});
		} else if (listItem.kind === ListItemType.Tag) {
			return props.mainView === 'notes' && isTagSelected(listItem.tag, { selectedTagIds: [props.selectedTagId], notesParentType: props.notesParentType });
		} else if (listItem.kind === ListItemType.Note) {
			return props.mainView === 'notes' && props.selectedNoteIds[0] === listItem.note.id && isNoteSelected(listItem);
		} else {
			return isIndexInSelection(index);
		}
	}, [props.listItems, isIndexInSelection, props.selectedFolderId, props.selectedTagId, props.selectedNoteIds, props.notesParentType, props.mainView, folderHasVisibleSelectedNote, isNoteSelected]);

	const appStateSelectedIndexes = useMemo(() => {
		const selectedIndexes = [];
		for (let i = 0; i < props.listItems.length; i++) {
			if (isIndexInSelection(i)) {
				selectedIndexes.push(i);
			}
		}
		return selectedIndexes;
	}, [props.listItems, isIndexInSelection]);

	const appStateSelectedIndex = useMemo(() => {
		return props.listItems.findIndex((_item, index) => isIndexPrimarySelected(index));
	}, [props.listItems, isIndexPrimarySelected]);

	// The main index of all selected indexes. This is where the focus will go.
	// Ignored if not included in appStateSelectedIndexes.
	const [primarySelectedIndex, setPrimarySelectedIndex] = useState(0);

	// Not all list items correspond with selectable Joplin folders/tags, but we want to
	// be able to select them anyway. This is handled with selectedIndexOverride.
	//
	// When selectedIndexOverride >= 0, it corresponds to the index of a selected item with no
	// specific note parent item (e.g. a header).
	const [selectedIndexOverride, setSelectedIndexOverride] = useState(-1);
	useEffect(() => {
		setSelectedIndexOverride(-1);
		setPrimarySelectedIndex(appStateSelectedIndex);
	}, [appStateSelectedIndex]);

	const updateSelectedIndex = useCallback((newIndex: number, options: UpdateSelectedIndexOptions) => {
		if (newIndex < 0) {
			newIndex = 0;
		} else if (newIndex >= props.listItems.length) {
			newIndex = props.listItems.length - 1;
		}

		const newItem = props.listItems[newIndex];
		let newOverrideIndex = -1;
		if (newItem.kind === ListItemType.AllNotes) {
			props.dispatch({
				type: 'SMART_FILTER_SELECT',
				id: ALL_NOTES_FILTER_ID,
			});
			props.dispatch({ type: 'MAIN_VIEW_SET', view: 'notes' });
		} else if (newItem.kind === ListItemType.Folder) {
			props.dispatch({
				type: options.extend ? 'FOLDER_SELECT_ADD' : 'FOLDER_SELECT',
				id: newItem.folder.id,
			});
			props.dispatch({ type: 'MAIN_VIEW_SET', view: 'notes' });
		} else if (newItem.kind === ListItemType.Tag) {
			props.dispatch({
				type: options.extend ? 'TAG_SELECT_ADD' : 'TAG_SELECT',
				id: newItem.tag.id,
			});
			props.dispatch({ type: 'MAIN_VIEW_SET', view: 'notes' });
		} else if (newItem.kind === ListItemType.Note) {
			const note = newItem.note;
			const sameFolder = props.notesParentType === 'Folder' && props.selectedFolderId === note.parent_id;
			if (sameFolder) {
				props.dispatch({
					type: options.extend ? 'NOTE_SELECT_ADD' : 'NOTE_SELECT',
					id: note.id,
				});
			} else {
				props.dispatch({
					type: 'FOLDER_AND_NOTE_SELECT',
					folderId: note.parent_id,
					noteId: note.id,
				});
			}
			props.dispatch({ type: 'MAIN_VIEW_SET', view: 'notes' });
		} else {
			newOverrideIndex = newIndex;
		}
		setSelectedIndexOverride(newOverrideIndex);
		setPrimarySelectedIndex(newIndex);
	}, [props.listItems, props.dispatch, props.notesParentType, props.selectedFolderId]);

	const selectedIndexes = useMemo(() => {
		return selectedIndexOverride === -1 ? appStateSelectedIndexes : [selectedIndexOverride];
	}, [appStateSelectedIndexes, selectedIndexOverride]);
	const selectedIndex = selectedIndexes.includes(primarySelectedIndex) ? primarySelectedIndex : (selectedIndexes[0] ?? -1);

	return {
		selectedIndex,
		selectedIndexes,
		updateSelectedIndex,
	};
};

export default useSelectedSidebarIndexes;
