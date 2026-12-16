import * as React from 'react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { connect } from 'react-redux';
import { Dispatch } from 'redux';
import { _ } from '@joplin/lib/locale';
import { themeStyle } from '@joplin/lib/theme';
import { AppState } from '../../app.reducer';
import bridge from '../../services/bridge';
import NewWindowOrIFrame, { WindowMode } from '../NewWindowOrIFrame';
import StyleSheetContainer from '../StyleSheets/StyleSheetContainer';
import { buildCloudFilePreviewDocument } from './previewDocument';

interface Props {
	dispatch: Dispatch;
	windowId: string;
	fileKey: string;
	fileName: string;
	themeId: number;
}

const noop = () => {};

const CloudFilePreviewWindow: React.FC<Props> = props => {
	const [content, setContent] = useState<string|null>(null);
	const [error, setError] = useState('');

	useEffect(() => {
		let cancelled = false;
		setContent(null);
		setError('');

		const loadFile = async () => {
			try {
				const text = await bridge().cloudReadText(props.fileKey);
				if (!cancelled) setContent(text);
			} catch (error) {
				if (!cancelled) setError(error.message);
			}
		};
		void loadFile();

		return () => {
			cancelled = true;
		};
	}, [props.fileKey]);

	const onClose = useCallback(() => {
		props.dispatch({ type: 'CLOUD_FILE_PREVIEW_CLOSE', windowId: props.windowId });
	}, [props.dispatch, props.windowId]);

	const previewDocument = useMemo(() => {
		if (content === null) return '';
		return buildCloudFilePreviewDocument(props.fileName, content, themeStyle(props.themeId));
	}, [content, props.fileName, props.themeId]);

	return <NewWindowOrIFrame
		onWindow={noop}
		mode={WindowMode.NewWindow}
		windowId={props.windowId}
		onClose={onClose}
		title={`${props.fileName} - ${_('Preview')}`}
	>
		<div className='cloud-file-preview'>
			<div className='cloud-file-preview-header'>
				<i className='far fa-file-alt' aria-hidden='true'/>
				<span className='cloud-file-preview-title' title={props.fileName}>{props.fileName}</span>
				<span className='cloud-file-preview-readonly'>{_('Read-only preview')}</span>
			</div>
			<div className='cloud-file-preview-body'>
				{error && <div className='cloud-file-preview-message -error'>
					{_('Failed to load file: %s', error)}
				</div>}
				{!error && content === null && <div className='cloud-file-preview-message'>
					<i className='fas fa-spinner fa-spin' aria-hidden='true'/>
					<span>{_('Loading...')}</span>
				</div>}
				{!error && content !== null && <iframe
					className='cloud-file-preview-frame'
					title={props.fileName}
					srcDoc={previewDocument}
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
	};
})(CloudFilePreviewWindow);
