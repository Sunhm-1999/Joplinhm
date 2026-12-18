import { MouseEvent } from 'react';
import { ModelType } from '@joplin/lib/BaseModel';
import { RefObject, useCallback } from 'react';
import { Dispatch } from 'redux';
import { ListItem, ListItemType, NoteListItem } from '../types';
import shim from '@joplin/lib/shim';

export interface ItemClickEvent {
	id: string;
	type: ModelType;
	event: MouseEvent;
}

interface Props {
	itemsRef: RefObject<ListItem[]>;
	selectedIndexesRef: RefObject<number[]>;
	dispatch: Dispatch;
	selectedFolderId: string;
	notesParentType: string;
}

const listItemToId = (item: ListItem) => {
	if (item.kind === ListItemType.Tag) return item.tag.id;
	if (item.kind === ListItemType.Folder) return item.folder.id;
	if (item.kind === ListItemType.Note) return item.note.id;
	return null;
};

const useOnItemClick = ({ dispatch, selectedIndexesRef, itemsRef, selectedFolderId, notesParentType }: Props) => {
	return useCallback(({ id, type, event }: ItemClickEvent) => {
		if (type === ModelType.Note) {
			dispatch({ type: 'MAIN_VIEW_SET', view: 'notes' });

			const noteItem = itemsRef.current.find((item): item is NoteListItem => {
				return item.kind === ListItemType.Note && item.note.id === id;
			});
			if (!noteItem) return;

			const sameFolder = notesParentType === 'Folder' && selectedFolderId === noteItem.note.parent_id;
			if (sameFolder) {
				if (event.shiftKey) {
					dispatch({ type: 'NOTE_SELECT_EXTEND', id });
				} else if (shim.isMac() ? event.metaKey : event.ctrlKey) {
					dispatch({ type: 'NOTE_SELECT_TOGGLE', id });
				} else {
					dispatch({ type: 'NOTE_SELECT', id });
				}
			} else {
				dispatch({
					type: 'FOLDER_AND_NOTE_SELECT',
					folderId: noteItem.note.parent_id,
					noteId: id,
				});
			}
			return;
		}

		const action = type === ModelType.Folder ? 'FOLDER_SELECT' : 'TAG_SELECT';
		dispatch({ type: 'MAIN_VIEW_SET', view: 'notes' });
		const selectedIndexes = selectedIndexesRef.current;
		const findItemIndex = () => itemsRef.current.findIndex(item => listItemToId(item) === id);

		if (event.shiftKey && selectedIndexes.length > 0) {
			const index = findItemIndex();
			if (index === -1) throw new Error(`No item found with ID: ${id}`);

			const lastAddedIndex = selectedIndexes[selectedIndexes.length - 1];
			const indexStart = Math.min(index, lastAddedIndex);
			const indexStop = Math.max(index, lastAddedIndex);
			const itemIds = itemsRef.current.slice(indexStart, indexStop + 1)
				.map(listItemToId)
				.filter(id => !!id);

			dispatch({
				type: `${action}_ADD`,
				ids: itemIds,
			});
		} else if (shim.isMac() ? event.metaKey : event.ctrlKey) {
			const index = findItemIndex();
			// Don't allow unselecting all items: Keep at least one item selected
			const canDeselect = selectedIndexes.length > 1;
			const actionType = canDeselect && selectedIndexes.includes(index) ? 'REMOVE' : 'ADD';
			dispatch({
				type: `${action}_${actionType}`,
				id: id,
			});
		} else {
			dispatch({
				type: action,
				id: id,
			});
		}
	}, [dispatch, selectedIndexesRef, itemsRef, selectedFolderId, notesParentType]);
};

export default useOnItemClick;
