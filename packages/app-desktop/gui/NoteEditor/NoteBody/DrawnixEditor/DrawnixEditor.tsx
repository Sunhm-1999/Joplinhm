import * as React from 'react';
import { ForwardedRef, forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { NoteBodyEditorProps, NoteBodyEditorRef } from '../../utils/types';
import { Drawnix } from '@drawnix/drawnix';
import { BoardChangeData } from '@plait-board/react-board';
import { BoardTransforms, getSelectedElements, PlaitBoard, PlaitElement, PlaitTheme, ThemeColorMode, Viewport } from '@plait/core';
import { MindElement } from '@plait/mind';
import { _ } from '@joplin/lib/locale';
import { DrawnixDocument, DrawnixTheme, DrawnixViewport, parseDrawnix, serializeDrawnix } from '@joplin/lib/services/drawnix';
import DrawnixPropertiesPanel from './DrawnixPropertiesPanel';

const SAVE_DEBOUNCE_MS = 400;

interface DrawnixEditorState {
	document: DrawnixDocument;
	parseError: string | null;
	revision: number;
}

interface DrawnixBoardProps {
	value: PlaitElement[];
	viewport?: Viewport;
	theme?: PlaitTheme;
	onChange?: (value: BoardChangeData)=> void;
	onSelectionChange?: ()=> void;
	onValueChange?: ()=> void;
	onThemeChange?: (value: ThemeColorMode)=> void;
	afterInit?: (board: PlaitBoard)=> void;
}

// Drawnix's published props intersect onChange with HTMLAttributes.onChange,
// so use the editor's actual callback signature instead.
const DrawnixBoard = Drawnix as unknown as React.FC<DrawnixBoardProps>;

const DrawnixEditor = (props: NoteBodyEditorProps, ref: ForwardedRef<NoteBodyEditorRef>) => {
	const bodyRef = useRef(props.content);
	bodyRef.current = props.content;

	const [editorState, setEditorState] = useState<DrawnixEditorState>(() => {
		const parsed = parseDrawnix(props.content);
		return {
			document: parsed.document,
			parseError: parsed.parseError,
			revision: 0,
		};
	});
	const [themeColorMode, setThemeColorMode] = useState<ThemeColorMode>(() => {
		return (editorState.document.theme?.themeColorMode as ThemeColorMode) ?? ThemeColorMode.default;
	});
	const [board, setBoard] = useState<PlaitBoard | null>(null);
	const [, setSidebarRevision] = useState(0);
	const sidebarRefreshFrameRef = useRef<number | null>(null);
	const documentRef = useRef<DrawnixDocument>(editorState.document);
	documentRef.current = editorState.document;
	const lastSerializedRef = useRef<string>(JSON.stringify(editorState.document));
	const lastEmittedBodyRef = useRef(props.content);
	const pendingDocumentRef = useRef<DrawnixDocument | null>(null);
	const pendingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
	const onChangeRef = useRef(props.onChange);
	onChangeRef.current = props.onChange;

	const refreshSidebar = useCallback(() => {
		setSidebarRevision(current => current + 1);
	}, []);

	const onBoardInit = useCallback((nextBoard: PlaitBoard) => {
		setBoard(nextBoard);
		refreshSidebar();
	}, [refreshSidebar]);

	const onThemeChange = useCallback((value: ThemeColorMode) => {
		setThemeColorMode(value);
		refreshSidebar();
	}, [refreshSidebar]);

	const refreshSidebarAfterChange = useCallback(() => {
		if (sidebarRefreshFrameRef.current !== null) return;
		sidebarRefreshFrameRef.current = window.requestAnimationFrame(() => {
			sidebarRefreshFrameRef.current = null;
			refreshSidebar();
		});
	}, [refreshSidebar]);

	useEffect(() => {
		return () => {
			if (sidebarRefreshFrameRef.current !== null) window.cancelAnimationFrame(sidebarRefreshFrameRef.current);
		};
	}, []);

	const flushPendingSave = useCallback((): string => {
		if (pendingTimeoutRef.current !== null) {
			clearTimeout(pendingTimeoutRef.current);
			pendingTimeoutRef.current = null;
		}

		const document = pendingDocumentRef.current;
		if (!document) return bodyRef.current;

		pendingDocumentRef.current = null;
		lastSerializedRef.current = JSON.stringify(document);
		const newBody = serializeDrawnix(bodyRef.current, document);
		bodyRef.current = newBody;
		lastEmittedBodyRef.current = newBody;
		onChangeRef.current({ changeId: null, content: newBody });
		return newBody;
	}, []);

	useEffect(() => {
		if (props.content === lastEmittedBodyRef.current) return;

		if (pendingTimeoutRef.current !== null) {
			clearTimeout(pendingTimeoutRef.current);
			pendingTimeoutRef.current = null;
		}
		pendingDocumentRef.current = null;

		const parsed = parseDrawnix(props.content);
		lastEmittedBodyRef.current = props.content;
		lastSerializedRef.current = JSON.stringify(parsed.document);
		documentRef.current = parsed.document;
		setBoard(null);
		setThemeColorMode((parsed.document.theme?.themeColorMode as ThemeColorMode) ?? ThemeColorMode.default);
		setEditorState(current => ({
			document: parsed.document,
			parseError: parsed.parseError,
			revision: current.revision + 1,
		}));
	}, [props.content, props.contentKey]);

	useEffect(() => {
		return () => { flushPendingSave(); };
	}, [flushPendingSave]);

	useImperativeHandle(ref, () => ({
		content: () => flushPendingSave(),
		resetScroll: () => { /* not applicable */ },
		scrollTo: () => { /* not applicable */ },
		supportsCommand: () => false,
		execCommand: async () => { /* not applicable */ },
	}), [flushPendingSave]);

	const onBoardChange = useCallback((data: BoardChangeData) => {
		const document: DrawnixDocument = {
			...documentRef.current,
			elements: data.children,
			viewport: data.viewport as unknown as DrawnixViewport,
			theme: data.theme as unknown as DrawnixTheme,
		};
		documentRef.current = document;

		const serialized = JSON.stringify(document);
		if (serialized === lastSerializedRef.current) return;

		pendingDocumentRef.current = document;
		if (pendingTimeoutRef.current !== null) clearTimeout(pendingTimeoutRef.current);
		pendingTimeoutRef.current = setTimeout(() => {
			pendingTimeoutRef.current = null;
			flushPendingSave();
		}, SAVE_DEBOUNCE_MS);
	}, [flushPendingSave]);

	const onSelectTheme = useCallback((mode: ThemeColorMode) => {
		if (!board) return;
		BoardTransforms.updateThemeColor(board, mode);
		setThemeColorMode(mode);
		refreshSidebar();
	}, [board, refreshSidebar]);

	const selectedMindElements = board
		? getSelectedElements(board).filter((element): element is MindElement => MindElement.isMindElement(board, element))
		: [];

	if (editorState.parseError) {
		return (
			<div className="drawnix-editor" style={props.style}>
				<div className="error">
					<div className="panel">
						<div className="title">{_('This Drawnix board could not be loaded')}</div>
						<div className="detail">{editorState.parseError}</div>
						<div>{_('Click the eye icon in the toolbar to switch to the Markdown editor and fix the JSON manually.')}</div>
					</div>
				</div>
			</div>
		);
	}

	return (
		<div className="drawnix-editor" style={props.style}>
			<div className="drawnix-editor-board">
				<DrawnixBoard
					key={editorState.revision}
					value={editorState.document.elements as PlaitElement[]}
					viewport={editorState.document.viewport as unknown as Viewport}
					theme={editorState.document.theme as unknown as PlaitTheme}
					onChange={onBoardChange}
					onSelectionChange={refreshSidebar}
					onValueChange={refreshSidebarAfterChange}
					onThemeChange={onThemeChange}
					afterInit={onBoardInit}
				/>
			</div>
			<DrawnixPropertiesPanel
				board={board}
				themeColorMode={themeColorMode}
				selectedElements={selectedMindElements}
				onThemeChange={onSelectTheme}
				onStyleChange={refreshSidebar}
			/>
		</div>
	);
};

export default forwardRef(DrawnixEditor);
