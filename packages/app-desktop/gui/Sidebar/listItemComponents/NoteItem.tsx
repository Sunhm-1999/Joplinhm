import * as React from 'react';
import { useId } from 'react';
import { ModelType } from '@joplin/lib/BaseModel';
import CommandService from '@joplin/lib/services/CommandService';
import { NoteEntity } from '@joplin/lib/services/database/types';
import Note from '@joplin/lib/models/Note';
import { StyledListItemAnchor, StyledSpanFix } from '../styles';
import { ItemContextMenuListener, ItemDragListener } from '../types';
import ListItemWrapper, { ItemSelectionState, ListItemRef } from './ListItemWrapper';
import { ItemClickEvent } from '../hooks/useOnItemClick';
import { JoplinsNoteIcon, JoplinsTodoIcon } from '../../joplinsIcons';

interface NoteItemProps {
	anchorRef: ListItemRef;
	note: NoteEntity;
	depth: number;
	selectionState: ItemSelectionState;
	noteItem_click: (event: ItemClickEvent)=> void;
	onNoteDragStart_: ItemDragListener;
	onNoteContextMenu_: ItemContextMenuListener;
	index: number;
	itemCount: number;
}

function NoteItem(props: NoteItemProps) {
	const { note, selectionState } = props;
	const titleId = useId();
	const title = Note.displayTitle(note);

	return (
		<ListItemWrapper
			containerRef={props.anchorRef}
			depth={props.depth}
			selectionState={selectionState}
			itemIndex={props.index}
			itemCount={props.itemCount}
			className={`list-item-container sidebar-note-item list-item-depth-${props.depth} ${selectionState.selected ? 'selected' : ''}`}
			highlightOnHover={true}
			onDragStart={props.onNoteDragStart_}
			onContextMenu={props.onNoteContextMenu_}
			draggable={true}
			data-id={note.id}
			data-type={ModelType.Note}
			aria-labelledby={titleId}
		>
			<StyledListItemAnchor
				className="list-item"
				id={titleId}
				selected={selectionState.selected}
				onClick={(event: React.MouseEvent) => {
					props.noteItem_click({
						id: note.id, type: ModelType.Note, event,
					});
				}}
				onDoubleClick={() => {
					void CommandService.instance().execute('openNoteInNewWindow', note.id);
				}}
			>
				<span className='sidebar-note-icon' aria-hidden='true'>
					{note.is_todo ? <JoplinsTodoIcon/> : <JoplinsNoteIcon/>}
				</span>
				<StyledSpanFix className="title">{title}</StyledSpanFix>
			</StyledListItemAnchor>
		</ListItemWrapper>
	);
}

export default NoteItem;
