import { ListItem, ListItemType, NoteListItem } from '../../types';

export type NoteDropEdge = 'before'|'after';

export interface NoteDropPosition {
	folderId: string;
	targetNoteId: string;
	edge: NoteDropEdge;
	index: number;
}

export const getNoteIdsInFolder = (listItems: ListItem[], folderId: string) => {
	return listItems
		.filter((item): item is NoteListItem => item.kind === ListItemType.Note && item.folderId === folderId)
		.map(item => item.note.id);
};

export const getOrderedDraggedNoteIds = (listItems: ListItem[], noteIds: string[]) => {
	const selectedIds = new Set(noteIds);
	const output = listItems
		.filter((item): item is NoteListItem => item.kind === ListItemType.Note && selectedIds.has(item.note.id))
		.map(item => item.note.id);

	for (const noteId of noteIds) {
		if (!output.includes(noteId)) output.push(noteId);
	}

	return output;
};

export const getNoteDropIndex = (orderedNoteIds: string[], draggedNoteIds: string[], targetNoteId: string, edge: NoteDropEdge) => {
	const draggedIds = new Set(draggedNoteIds);
	if (!draggedIds.size || draggedIds.has(targetNoteId)) return null;
	if (!orderedNoteIds.includes(targetNoteId)) return null;

	const draggedInFolderOrder = orderedNoteIds.filter(id => draggedIds.has(id));
	const draggedOtherIds = draggedNoteIds.filter(id => !orderedNoteIds.includes(id));
	const draggedBlock = [...draggedInFolderOrder, ...draggedOtherIds];
	const remainingNoteIds = orderedNoteIds.filter(id => !draggedIds.has(id));
	const targetIndex = remainingNoteIds.indexOf(targetNoteId);
	const insertionIndex = targetIndex + (edge === 'after' ? 1 : 0);
	const proposedOrder = [
		...remainingNoteIds.slice(0, insertionIndex),
		...draggedBlock,
		...remainingNoteIds.slice(insertionIndex),
	];

	const isNoOp = proposedOrder.length === orderedNoteIds.length
		&& proposedOrder.every((id, index) => id === orderedNoteIds[index]);
	if (isNoOp) return null;

	if (insertionIndex === remainingNoteIds.length) return orderedNoteIds.length;
	return orderedNoteIds.indexOf(remainingNoteIds[insertionIndex]);
};

export const getNoteDropPosition = (listItems: ListItem[], draggedNoteIds: string[], targetNoteId: string, edge: NoteDropEdge): NoteDropPosition|null => {
	const targetItem = listItems.find((item): item is NoteListItem => item.kind === ListItemType.Note && item.note.id === targetNoteId);
	if (!targetItem) return null;

	const draggedNoteIdsSet = new Set(draggedNoteIds);
	const draggedItems = listItems.filter((item): item is NoteListItem => item.kind === ListItemType.Note && draggedNoteIdsSet.has(item.note.id));
	if (draggedItems.some(item => item.folderId !== targetItem.folderId)) return null;

	const orderedNoteIds = getNoteIdsInFolder(listItems, targetItem.folderId);
	const index = getNoteDropIndex(orderedNoteIds, draggedNoteIds, targetNoteId, edge);
	if (index === null) return null;

	return {
		folderId: targetItem.folderId,
		targetNoteId,
		edge,
		index,
	};
};
