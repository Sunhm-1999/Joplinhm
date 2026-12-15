export interface CloudFolderEntry {
	kind: 'folder';
	name: string;
	key: string;
}

export interface CloudFileEntry {
	kind: 'file';
	name: string;
	key: string;
	size: number;
	lastModified: number;
}

export type CloudDirectoryEntry = CloudFolderEntry | CloudFileEntry;

export interface CloudDirectoryListing {
	rootPrefix: string;
	prefix: string;
	folders: CloudFolderEntry[];
	files: CloudFileEntry[];
}
