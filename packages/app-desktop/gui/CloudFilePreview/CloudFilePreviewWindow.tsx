import * as React from 'react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { connect } from 'react-redux';
import { Dispatch } from 'redux';
import { _ } from '@joplin/lib/locale';
import { AppState } from '../../app.reducer';
import bridge from '../../services/bridge';
import NewWindowOrIFrame, { WindowMode } from '../NewWindowOrIFrame';
import StyleSheetContainer from '../StyleSheets/StyleSheetContainer';
import { MarkupLanguage } from '@joplin/renderer';
import { getGlobalSettings } from '@joplin/renderer/types';
import Setting from '@joplin/lib/models/Setting';
import { ScrollbarSize } from '@joplin/lib/models/settings/builtInMetadata';
import Button, { ButtonLevel } from '../Button/Button';
import isCompleteHtmlDocument from './isCompleteHtmlDocument';
import { escapeHtml } from '@joplin/lib/string-utils';
import { themeStyle } from '@joplin/lib/theme';
import markupLanguageUtils from '@joplin/lib/utils/markupLanguageUtils';
import { JoplinsCloudFileIcon } from '../joplinsIcons';

interface Props {
	dispatch: Dispatch;
	windowId: string;
	fileKey: string;
	fileName: string;
	themeId: number;
	customCss: string;
	viewerFontFamily: string;
	scrollbarSize: ScrollbarSize;
}

const noop = () => {};

const extensionOf = (fileName: string) => {
	const match = /\.([^.]+)$/.exec(fileName);
	return match ? match[1].toLowerCase() : '';
};

const CloudFilePreviewWindow: React.FC<Props> = props => {
	const [content, setContent] = useState<string|null>(null);
	const [previewDocument, setPreviewDocument] = useState('');
	const [error, setError] = useState('');
	const [isRendering, setIsRendering] = useState(false);
	const [loadToken, setLoadToken] = useState(0);

	const extension = useMemo(() => extensionOf(props.fileName), [props.fileName]);
	const isMarkdown = extension === 'md' || extension === 'markdown';
	const isHtml = extension === 'html' || extension === 'htm';
	const isCompleteHtml = useMemo(() => {
		return content !== null && isHtml && isCompleteHtmlDocument(content);
	}, [content, isHtml]);

	useEffect(() => {
		let cancelled = false;
		setContent(null);
		setPreviewDocument('');
		setError('');
		setIsRendering(false);

		const loadFile = async () => {
			try {
				const text = await bridge().cloudReadText(props.fileKey);
				if (!cancelled) setContent(text);
			} catch (loadError) {
				if (!cancelled) setError(loadError.message);
			}
		};
		void loadFile();

		return () => {
			cancelled = true;
		};
	}, [props.fileKey, loadToken]);

	const onClose = useCallback(() => {
		props.dispatch({ type: 'CLOUD_FILE_PREVIEW_CLOSE', windowId: props.windowId });
	}, [props.dispatch, props.windowId]);

	const renderer = useMemo(() => {
		return markupLanguageUtils.newMarkupToHtml({}, { customCss: props.customCss });
	}, [props.customCss]);

	const markupLanguage = isMarkdown ? MarkupLanguage.Markdown : MarkupLanguage.Html;
	const markupContent = useMemo(() => {
		if (content === null) return '';
		return isMarkdown || isHtml ? content : `<pre>${escapeHtml(content)}</pre>`;
	}, [content, isHtml, isMarkdown]);

	useEffect(() => {
		if (content === null || isCompleteHtml) return () => {};

		let cancelled = false;
		setPreviewDocument('');
		setIsRendering(true);

		const renderMarkup = async () => {
			try {
				const theme = themeStyle(props.themeId);
				const result = await renderer.render(markupLanguage, markupContent, theme, {
					codeTheme: theme.codeThemeCss,
					resources: {},
					splitted: false,
					whiteBackgroundNoteRendering: false,
					baseFontFamily: props.viewerFontFamily,
					scrollbarSize: props.scrollbarSize,
					globalSettings: getGlobalSettings(Setting),
				});
				// The rendered snippet has note styles but not the viewer window's padding.
				if (!cancelled) setPreviewDocument(`${result.html}<style>#rendered-md { padding: 16px 20px 32px; }</style>`);
			} catch (renderError) {
				if (!cancelled) setError(renderError.message);
			} finally {
				if (!cancelled) setIsRendering(false);
			}
		};
		void renderMarkup();

		return () => {
			cancelled = true;
		};
	}, [content, isCompleteHtml, markupLanguage, markupContent, renderer, props.themeId, props.viewerFontFamily, props.scrollbarSize]);

	const isLoading = content === null || (!isCompleteHtml && (isRendering || !previewDocument));

	return <NewWindowOrIFrame
		onWindow={noop}
		mode={WindowMode.NewWindow}
		windowId={props.windowId}
		onClose={onClose}
		title={`${props.fileName} - ${_('Preview')}`}
	>
		<div className='cloud-file-preview'>
			<div className='cloud-file-preview-header'>
				<span className='cloud-file-preview-icon' aria-hidden='true'><JoplinsCloudFileIcon/></span>
				<span className='cloud-file-preview-title' title={props.fileName}>{props.fileName}</span>
				<span className='cloud-file-preview-readonly'>{_('Read-only preview')}</span>
			</div>
			<div className='cloud-file-preview-body'>
				{error ? <div className='cloud-file-preview-message -error' role='alert'>
					<span className='cloud-file-preview-error-icon' aria-hidden='true'><i className='fas fa-exclamation-triangle'/></span>
					<span>{_('Failed to load file: %s', error)}</span>
					<Button
						type='button'
						level={ButtonLevel.Secondary}
						iconName='fas fa-redo'
						title={_('Retry')}
						onClick={() => setLoadToken(token => token + 1)}
					/>
				</div> : isLoading ? <div className='cloud-file-preview-message' role='status'>
					<i className='fas fa-spinner fa-spin' aria-hidden='true'/>
					<span>{_('Loading...')}</span>
				</div> : <iframe
					className='cloud-file-preview-frame'
					title={props.fileName}
					srcDoc={isCompleteHtml ? content : previewDocument}
					sandbox='allow-popups allow-popups-to-escape-sandbox'
				/>}
			</div>
		</div>
		<StyleSheetContainer/>
	</NewWindowOrIFrame>;
};

export default connect((state: AppState) => {
	return {
		themeId: state.settings.theme,
		customCss: state.customViewerCss,
		viewerFontFamily: state.settings['style.viewer.fontFamily'],
		scrollbarSize: state.settings['style.scrollbarSize'],
	};
})(CloudFilePreviewWindow);
