export const cloudDragDataType = 'application/x-joplin-cloud-file';

export const ensureTrailingSlash = (prefix: string) => {
	if (!prefix) return '';
	return prefix.endsWith('/') ? prefix : `${prefix}/`;
};

export const normalizeRelativePrefix = (prefix: string) => {
	return ensureTrailingSlash((prefix || '').replace(/^\/+/, ''));
};

export const cloudFolderNameFromKey = (key: string) => {
	const segments = key.replace(/\/+$/, '').split('/');
	return segments[segments.length - 1] ?? '';
};

export const cloudFileNameFromKey = (key: string) => {
	const segments = key.split('/');
	return segments[segments.length - 1] ?? '';
};

export const cloudParentPrefix = (fileKey: string) => {
	const index = fileKey.lastIndexOf('/');
	return index < 0 ? '' : fileKey.slice(0, index + 1);
};

export const cloudParentFolderPrefix = (folderPrefix: string) => {
	const trimmed = folderPrefix.replace(/\/+$/, '');
	const index = trimmed.lastIndexOf('/');
	return index < 0 ? '' : trimmed.slice(0, index + 1);
};

export const isValidCloudFolderName = (name: string) => {
	const trimmed = name.trim();
	if (trimmed.length === 0 || trimmed.length > 200 || trimmed === '.' || trimmed === '..') return false;
	for (const character of trimmed) {
		const code = character.codePointAt(0);
		if (code < 32 || code === 127 || character === '/' || character === '\\') return false;
	}
	return true;
};

const sanitizeCloudName = (name: string) => {
	let output = '';
	for (const character of name || '') {
		const code = character.codePointAt(0);
		if (character === '/' || character === '\\') {
			output += '-';
		} else if (code >= 32 && code !== 127) {
			output += character;
		}
	}
	return output.trim();
};

export const cloudSafeFileName = (title: string, extension: string, fallbackName: string) => {
	let name = sanitizeCloudName(title);
	if (!name) name = sanitizeCloudName(fallbackName) || 'Untitled';
	if (!name.toLowerCase().endsWith(extension.toLowerCase())) name += extension;
	return name;
};
