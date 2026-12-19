import * as React from 'react';
import { AppState } from '../../app.reducer';
import { FolderEntity, NoteEntity, TagsWithNoteCountEntity } from '@joplin/lib/services/database/types';
import { PluginStates } from '@joplin/lib/services/plugins/reducer';
import { StateShare } from '@joplin/lib/services/share/reducer';
import { connect } from 'react-redux';
import { Dispatch } from 'redux';
import { useMemo, useRef, useState } from 'react';
import ItemList from '../ItemList';
import useElementHeight from '../hooks/useElementHeight';
import useSidebarListData from './hooks/useSidebarListData';
import useSelectedSidebarIndexes from './hooks/useSelectedSidebarIndexes';
import useOnSidebarKeyDownHandler from './hooks/useOnSidebarKeyDownHandler';
import useFocusHandler from './hooks/useFocusHandler';
import useOnRenderItem from './hooks/useOnRenderItem';
import { ListItem } from './types';
import useSidebarCommandHandler from './hooks/useSidebarCommandHandler';
import { stateUtils } from '@joplin/lib/reducer';
import useOnRenderListWrapper from './hooks/useOnRenderListWrapper';
import { MainView } from '../../app.reducer';
import useSidebarNotes from './hooks/useSidebarNotes';
import { PreviewsOrder } from '@joplin/lib/models/Note';

interface Props {
	dispatch: Dispatch;
	themeId: number;
	plugins: PluginStates;
	shares: StateShare[];

	tags: TagsWithNoteCountEntity[];
	folders: FolderEntity[];
	notesParentType: string;
	selectedTagIds: string[];
	selectedTagId: string;
	selectedFolderIds: string[];
	selectedFolderId: string;
	selectedSmartFilterId: string;
	collapsedFolderIds: string[];
	tagHeaderIsExpanded: boolean;
	rootFolderId: string;
	mainView: MainView;
	notes: NoteEntity[];
	notesSource: string;
	selectedNoteIds: string[];
	notesOrder: PreviewsOrder[];
	notesSortOrderField: string;
	uncompletedTodosOnTop: boolean;
	showCompletedTodos: boolean;
	watchedNoteFiles: string[];
	customCss: string;
}


const FolderAndTagList: React.FC<Props> = props => {
	const { notesByFolder, allNotes, folderErrors, retryFolder, refreshFolder } = useSidebarNotes({
		folders: props.folders,
		collapsedFolderIds: props.collapsedFolderIds,
		rootFolderId: props.rootFolderId,
		notes: props.notes,
		notesSource: props.notesSource,
		selectedFolderId: props.selectedFolderId,
		notesParentType: props.notesParentType,
		notesOrder: props.notesOrder,
		uncompletedTodosOnTop: props.uncompletedTodosOnTop,
		showCompletedTodos: props.showCompletedTodos,
	});

	const listItems = useSidebarListData({ ...props, notesByFolder, folderNoteErrors: folderErrors });
	const { selectedIndex, selectedIndexes, updateSelectedIndex } = useSelectedSidebarIndexes({
		...props,
		listItems: listItems,
		mainView: props.mainView,
	});

	const listContainerRef = useRef<HTMLDivElement|null>(null);
	const onRenderItem = useOnRenderItem({
		...props,
		selectedIndex,
		selectedIndexes,
		listItems,
		containerRef: listContainerRef,
		notes: allNotes,
		onRetryFolderNoteLoad: retryFolder,
		onNotesReordered: refreshFolder,
	});

	const onKeyEventHandler = useOnSidebarKeyDownHandler({
		dispatch: props.dispatch,
		listItems: listItems,
		selectedIndex,
		selectedIndexes,
		updateSelectedIndex,
		collapsedFolderIds: props.collapsedFolderIds,
		selectedNoteIds: props.selectedNoteIds,
		notesSortOrderField: props.notesSortOrderField,
		uncompletedTodosOnTop: props.uncompletedTodosOnTop,
		showCompletedTodos: props.showCompletedTodos,
		onNotesReordered: refreshFolder,
	});

	const itemListRef = useRef<ItemList<ListItem>|null>(null);
	const { focusSidebar } = useFocusHandler({ itemListRef, selectedIndex, listItems });

	useSidebarCommandHandler({ focusSidebar });

	const [itemListContainer, setItemListContainer] = useState<HTMLDivElement|null>(null);
	listContainerRef.current = itemListContainer;
	const listHeight = useElementHeight(itemListContainer);
	const listStyle = useMemo(() => ({ height: listHeight }), [listHeight]);

	const onRenderContentWrapper = useOnRenderListWrapper({
		selectedIndex,
		onKeyDown: onKeyEventHandler,
	});

	return (
		<div
			className='folder-and-tag-list'
			ref={setItemListContainer}
		>
			<ItemList
				className='items'
				ref={itemListRef}
				style={listStyle}

				items={listItems}
				itemRenderer={onRenderItem}
				renderContentWrapper={onRenderContentWrapper}

				// The selected item is the only item with tabindex=0. Always render it
				// to allow the item list to be focused.
				alwaysRenderSelection={true}
				selectedIndex={selectedIndex}

				itemHeight={30}
			/>
		</div>
	);
};

const mapStateToProps = (state: AppState) => {
	const mainWindowState = stateUtils.mainWindowState(state);

	return {
		themeId: state.settings.theme,
		tags: state.tags,
		folders: state.folders,
		notesParentType: mainWindowState.notesParentType,
		selectedFolderIds: mainWindowState.selectedFolderIds,
		selectedTagIds: mainWindowState.selectedTagIds,
		selectedFolderId: mainWindowState.selectedFolderId,
		selectedTagId: mainWindowState.selectedTagId,
		collapsedFolderIds: state.collapsedFolderIds,
		selectedSmartFilterId: mainWindowState.selectedSmartFilterId,
		plugins: state.pluginService.plugins,
		shares: state.shareService.shares,
		tagHeaderIsExpanded: state.settings.tagHeaderIsExpanded,
		rootFolderId: state.rootFolderId,
		mainView: state.mainView,
		notes: mainWindowState.notes,
		notesSource: mainWindowState.notesSource,
		selectedNoteIds: mainWindowState.selectedNoteIds,
		notesOrder: stateUtils.notesOrder(state.settings),
		notesSortOrderField: state.settings['notes.sortOrder.field'],
		uncompletedTodosOnTop: state.settings.uncompletedTodosOnTop,
		showCompletedTodos: state.settings.showCompletedTodos,
		watchedNoteFiles: state.watchedNoteFiles,
		customCss: state.customViewerCss,
	};
};

export default connect(mapStateToProps)(FolderAndTagList);
