import * as React from 'react';

import { FolderIcon, FolderIconType } from '@joplin/lib/services/database/types';
import { StyledListItemAnchor, StyledShareIcon, StyledSpanFix } from '../styles';
import { ItemClickListener, ItemContextMenuListener, ItemDragListener } from '../types';
import FolderIconBox from '../../FolderIconBox';
import { getTrashFolderId } from '@joplin/lib/services/trash';
import Folder from '@joplin/lib/models/Folder';
import { ModelType } from '@joplin/lib/BaseModel';
import { _ } from '@joplin/lib/locale';
import NoteCount from './NoteCount';
import ListItemWrapper, { ItemSelectionState, ListItemRef } from './ListItemWrapper';
import { useId, useState } from 'react';
import { ItemClickEvent } from '../hooks/useOnItemClick';
import SidebarNavItem from '../SidebarNavItem';
import { JoplinsNewFolderIcon, JoplinsNotebookIcon, JoplinsPlusIcon, JoplinsTrashIcon } from '../../joplinsIcons';
import CommandService from '@joplin/lib/services/CommandService';
import { createNoteInNotesRoot } from '../../WindowCommandsAndDialogs/commands/newNote';
import bridge from '../../../services/bridge';

const defaultFolderIconName = 'far fa-folder';

const isDefaultFolderIcon = (folderIcon: FolderIcon|null) => {
	return !folderIcon || (folderIcon.type === FolderIconType.FontAwesome && folderIcon.name === defaultFolderIconName);
};

const renderFolderIcon = (folderIcon: FolderIcon|null) => {
	return <div className='sidebar-folder-icon-box'>
		{isDefaultFolderIcon(folderIcon) ? <JoplinsNotebookIcon/> : <FolderIconBox folderIcon={folderIcon}/>}
	</div>;
};

interface FolderItemProps {
	anchorRef: ListItemRef;
	hasChildren: boolean;
	isRootFolder: boolean;
	isActiveFolder: boolean;
	isExpanded: boolean;
	parentId: string;
	depth: number;
	folderId: string;
	folderTitle: string;
	folderIcon: FolderIcon;
	noteCount: number;
	onFolderDragStart_: ItemDragListener;
	onFolderDragOver_: ItemDragListener;
	onFolderDrop_: ItemDragListener;
	itemContextMenu: ItemContextMenuListener;
	folderItem_click: (event: ItemClickEvent)=> void;
	onFolderToggleClick_: ItemClickListener;
	shareId: string;
	isPublished: boolean;
	selectionState: ItemSelectionState;
	noteLoadError?: boolean;
	onRetryNoteLoad?: ()=> void;

	index: number;
	itemCount: number;
}

function FolderItem(props: FolderItemProps) {
	const { hasChildren, isRootFolder, isActiveFolder, isExpanded, parentId, depth, selectionState, folderId, folderTitle, folderIcon, noteCount, onFolderDragStart_, onFolderDragOver_, onFolderDrop_, itemContextMenu, folderItem_click, onFolderToggleClick_, shareId, isPublished, noteLoadError, onRetryNoteLoad } = props;
	const [isAddingNote, setIsAddingNote] = useState(false);

	const shareTitle = _('Shared');
	const shareIcon = shareId && !parentId ? <StyledShareIcon aria-label={shareTitle} title={shareTitle} className="fas fa-share-alt"/> : null;
	const publishedTitle = _('Published');
	const publishedIcon = isPublished ? <StyledShareIcon aria-label={publishedTitle} title={publishedTitle} className="fas fa-globe"/> : null;
	const draggable = !isRootFolder && ![getTrashFolderId(), Folder.conflictFolderId()].includes(folderId);
	const isTopLevelNav = isRootFolder || folderId === getTrashFolderId();

	const doRenderFolderIcon = () => {
		return renderFolderIcon(folderIcon);
	};
	const renderNavFolderIcon = () => {
		if (folderId === getTrashFolderId()) return <JoplinsTrashIcon/>;
		if (isDefaultFolderIcon(folderIcon)) return <JoplinsNotebookIcon/>;
		return <FolderIconBox folderIcon={folderIcon}/>;
	};
	const retryNoteLoad = (event: React.MouseEvent) => {
		event.preventDefault();
		event.stopPropagation();
		onRetryNoteLoad?.();
	};
	const noteLoadErrorButton = noteLoadError ? (
		<button
			type="button"
			className="sidebar-note-load-error"
			title={`${_('Failed to load notes')} - ${_('Retry')}`}
			aria-label={_('Retry')}
			onClick={retryNoteLoad}
		>
			<i className="fas fa-exclamation-triangle" aria-hidden="true"/>
		</button>
	) : null;
	const titleId = useId();
	const onFolderClick = (event: React.MouseEvent<HTMLElement>) => {
		folderItem_click({
			id: folderId, type: ModelType.Folder, event,
		});

		const isModifiedClick = event.shiftKey || event.ctrlKey || event.metaKey;
		if (!hasChildren || isModifiedClick || event.detail > 1) return;
		if (!isExpanded || (isActiveFolder && !selectionState.multipleItemsSelected)) {
			onFolderToggleClick_(event);
		}
	};
	const addFolderButton = isRootFolder ? (
		<button
			type='button'
			className='sidebar-folder-add'
			title={_('New directory')}
			aria-label={_('New directory')}
			onClick={event => {
				event.stopPropagation();
				void CommandService.instance().execute('newFolder');
			}}
		>
			<JoplinsNewFolderIcon/>
		</button>
	) : null;
	const addNoteButton = isRootFolder ? (
		<button
			type='button'
			className='sidebar-note-add'
			title={_('New note')}
			aria-label={_('New note')}
			aria-busy={isAddingNote}
			disabled={isAddingNote}
			onClick={async event => {
				event.stopPropagation();
				if (isAddingNote) return;
				setIsAddingNote(true);
				try {
					await createNoteInNotesRoot();
				} catch (error) {
					bridge().showErrorMessageBox(error.message);
				} finally {
					setIsAddingNote(false);
				}
			}}
		>
			{isAddingNote ? <i className='fas fa-spinner fa-spin' aria-hidden='true'/> : <JoplinsPlusIcon/>}
		</button>
	) : null;

	return (
		<ListItemWrapper
			containerRef={props.anchorRef}
			depth={depth}
			selectionState={selectionState}
			itemIndex={props.index}
			itemCount={props.itemCount}
			expanded={hasChildren ? props.isExpanded : undefined}
			className={`list-item-container list-item-depth-${depth} ${selectionState.selected ? 'selected' : ''}`}
			highlightOnHover={true}
			onDragStart={onFolderDragStart_}
			onDragOver={onFolderDragOver_}
			onDrop={onFolderDrop_}
			onContextMenu={itemContextMenu}
			draggable={draggable}
			data-folder-id={folderId}
			data-id={folderId}
			data-type={ModelType.Folder}
			aria-labelledby={titleId}
		>
			{isTopLevelNav ? (
				<SidebarNavItem
					icon={renderNavFolderIcon()}
					labelId={titleId}
					label={folderTitle}
					selected={selectionState.selected}
					expanded={hasChildren ? isExpanded : undefined}
					folderId={folderId}
					tabIndex={-1}
					onClick={onFolderClick}
					extra={<>{noteLoadErrorButton}{publishedIcon}{shareIcon}<NoteCount count={noteCount}/>{addNoteButton}{addFolderButton}</>}
				/>
			) : (
				<>
					<StyledListItemAnchor
						className="list-item"
						id={titleId}
						isConflictFolder={folderId === Folder.conflictFolderId()}
						selected={selectionState.selected}
						shareId={shareId}
						isPublished={isPublished}
						data-folder-id={folderId}
						onClick={onFolderClick}
					>
						{doRenderFolderIcon()}<StyledSpanFix className="title">{folderTitle}</StyledSpanFix>
						{publishedIcon}{shareIcon} <NoteCount count={noteCount}/>
					</StyledListItemAnchor>
					{noteLoadErrorButton}
				</>
			)}
		</ListItemWrapper>
	);
}

export default FolderItem;
