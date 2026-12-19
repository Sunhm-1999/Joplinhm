import { Dispatch } from 'redux';
import type { CloudFileEntry } from './types';

let windowIdCounter = 0;

const openCloudFilePreview = (dispatch: Dispatch, file: Pick<CloudFileEntry, 'key'|'name'>) => {
	dispatch({
		type: 'CLOUD_FILE_PREVIEW_OPEN',
		windowId: `cloud-file-preview-${Date.now()}-${windowIdCounter++}`,
		fileKey: file.key,
		fileName: file.name,
	});
};

export default openCloudFilePreview;
