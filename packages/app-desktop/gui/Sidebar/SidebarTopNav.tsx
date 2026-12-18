import * as React from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { connect } from 'react-redux';
import { Dispatch } from 'redux';
import { _ } from '@joplin/lib/locale';
import Logger from '@joplin/utils/Logger';
import { AppState, MainView } from '../../app.reducer';
import bridge from '../../services/bridge';
import type { CloudDirectoryListing, CloudFileEntry, CloudFolderEntry } from '../../services/cloud/types';
import { cloudParentPrefix, normalizeRelativePrefix } from '../../services/cloud/CloudPathUtils';
import openCloudFilePreview from '../../services/cloud/openCloudFilePreview';
import SidebarNavItem from './SidebarNavItem';
import {
	JoplinsCloudDriveIcon,
	JoplinsCloudFileIcon,
	JoplinsEyeIcon,
	JoplinsFolderIcon,
	JoplinsHomeIcon,
} from '../joplinsIcons';

const logger = Logger.create('SidebarTopNav');

interface Props {
	dispatch: Dispatch;
	mainView: MainView;
	cloudDirectoryPrefix: string;
	cloudDirectoryVersion: number;
}

const prefixesForPath = (prefix: string) => {
	const output = [''];
	let current = '';
	for (const segment of prefix.split('/').filter(segment => !!segment)) {
		current += `${segment}/`;
		output.push(current);
	}
	return output;
};

const SidebarTopNav: React.FC<Props> = props => {
	const [listings, setListings] = useState<Record<string, CloudDirectoryListing>>({});
	const [expanded, setExpanded] = useState<Record<string, boolean>>({});
	const [loading, setLoading] = useState<Record<string, boolean>>({});
	const [error, setError] = useState('');
	const loadedPrefixes = useRef<Set<string>>(new Set());
	const loadingPrefixes = useRef<Set<string>>(new Set());
	const expandedRef = useRef(expanded);
	expandedRef.current = expanded;
	const lastVersionRef = useRef(props.cloudDirectoryVersion);

	const loadFolder = useCallback(async (rawPrefix: string) => {
		const prefix = normalizeRelativePrefix(rawPrefix);
		if (loadedPrefixes.current.has(prefix) || loadingPrefixes.current.has(prefix)) return;

		loadingPrefixes.current.add(prefix);
		setLoading(previous => ({ ...previous, [prefix]: true }));
		try {
			const listing = await bridge().cloudList(prefix);
			loadedPrefixes.current.add(prefix);
			setListings(previous => ({ ...previous, [prefix]: listing }));
			setError('');
		} catch (loadError) {
			logger.warn('Could not load cloud folder tree:', loadError);
			setError(loadError.message);
		} finally {
			loadingPrefixes.current.delete(prefix);
			setLoading(previous => {
				const next = { ...previous };
				delete next[prefix];
				return next;
			});
		}
	}, []);

	useEffect(() => {
		void loadFolder('');
	}, [loadFolder]);

	useEffect(() => {
		if (lastVersionRef.current === props.cloudDirectoryVersion) return;
		lastVersionRef.current = props.cloudDirectoryVersion;

		loadedPrefixes.current.clear();
		loadingPrefixes.current.clear();
		setListings({});
		setLoading({});
		setError('');

		const prefixes = new Set<string>(['']);
		for (const [prefix, isExpanded] of Object.entries(expandedRef.current)) {
			if (isExpanded) prefixes.add(prefix);
		}
		for (const prefix of prefixes) void loadFolder(prefix);
	}, [props.cloudDirectoryVersion, loadFolder]);

	useEffect(() => {
		if (props.mainView !== 'cloud') return;

		const openPrefix = normalizeRelativePrefix(props.cloudDirectoryPrefix);
		const prefixes = prefixesForPath(openPrefix);
		setExpanded(previous => {
			const next = { ...previous };
			for (const prefix of prefixes) next[prefix] = true;
			return next;
		});
		for (const prefix of prefixes) void loadFolder(prefix);
	}, [props.mainView, props.cloudDirectoryPrefix, loadFolder]);

	const openFolder = useCallback((rawPrefix: string) => {
		const prefix = normalizeRelativePrefix(rawPrefix);
		setExpanded(previous => ({ ...previous, [prefix]: true }));
		void loadFolder(prefix);
		props.dispatch({
			type: 'CLOUD_DIRECTORY_OPEN',
			prefix,
		});
	}, [loadFolder, props.dispatch]);

	const toggleFolder = useCallback((rawPrefix: string) => {
		const prefix = normalizeRelativePrefix(rawPrefix);
		const nextExpanded = !expandedRef.current[prefix];
		setExpanded(previous => ({ ...previous, [prefix]: nextExpanded }));
		if (nextExpanded) void loadFolder(prefix);
	}, [loadFolder]);

	const renderFile = (file: CloudFileEntry) => {
		return <div key={file.key} className="sidebar-cloud-folder-row -file" role="treeitem" aria-selected={false}>
			<button
				type="button"
				className="sidebar-cloud-folder-label"
				title={`${file.name} - ${_('Double-click to preview')}`}
				onClick={() => openFolder(cloudParentPrefix(file.key))}
				onDoubleClick={() => openCloudFilePreview(props.dispatch, file)}
			>
				<span className="sidebar-cloud-folder-icon" aria-hidden="true"><JoplinsCloudFileIcon/></span>
				<span>{file.name}</span>
			</button>
			<button
				type="button"
				className="sidebar-cloud-file-preview"
				title={_('Preview')}
				aria-label={_('Preview')}
				onClick={event => {
					event.stopPropagation();
					openCloudFilePreview(props.dispatch, file);
				}}
			>
				<JoplinsEyeIcon/>
			</button>
		</div>;
	};

	const renderFolder = (folder: CloudFolderEntry) => {
		const isExpanded = !!expanded[folder.key];
		const listing = listings[folder.key];
		const hasChildren = !listing || listing.folders.length + listing.files.length > 0;
		const isSelected = props.mainView === 'cloud' && normalizeRelativePrefix(props.cloudDirectoryPrefix) === folder.key;
		const isLoading = !!loading[folder.key] && !listing;

		return <div key={folder.key} className="sidebar-cloud-folder">
			<div className={`sidebar-cloud-folder-row ${isSelected ? '-selected' : ''}`} role="treeitem" aria-selected={isSelected} aria-expanded={hasChildren ? isExpanded : undefined}>
				<button
					type="button"
					className="sidebar-cloud-folder-label"
					onClick={() => {
						if (isSelected && isExpanded) toggleFolder(folder.key);
						else openFolder(folder.key);
					}}
				>
					<span className="sidebar-cloud-folder-icon" aria-hidden="true"><JoplinsFolderIcon/></span>
					<span>{folder.name}</span>
					{isLoading && <i className="fas fa-spinner fa-spin" aria-hidden="true"/>}
				</button>
			</div>
			{isExpanded && listing && (listing.folders.length > 0 || listing.files.length > 0) && (
				<div className="sidebar-cloud-children" role="group">
					{listing.folders.map(renderFolder)}
					{listing.files.map(renderFile)}
				</div>
			)}
		</div>;
	};

	const rootListing = listings[''];
	const rootExpanded = !!expanded[''];

	return <div className="sidebar-top-nav">
		<SidebarNavItem
			icon={<JoplinsHomeIcon/>}
			label={_('Home')}
			selected={props.mainView === 'home'}
			onClick={() => props.dispatch({ type: 'MAIN_VIEW_SET', view: 'home' })}
		/>
		<div className="sidebar-top-nav-cloud">
			<SidebarNavItem
				icon={<JoplinsCloudDriveIcon/>}
				label={_('Cloud drive')}
				selected={props.mainView === 'cloud' && !normalizeRelativePrefix(props.cloudDirectoryPrefix)}
				expanded={rootExpanded}
				onClick={() => {
					if (props.mainView === 'cloud' && !normalizeRelativePrefix(props.cloudDirectoryPrefix) && rootExpanded) toggleFolder('');
					else openFolder('');
				}}
			/>
			{rootExpanded && (
				<div className="sidebar-cloud-tree" role="tree">
					{rootListing?.folders.map(renderFolder)}
					{rootListing?.files.map(renderFile)}
					{error && <div className="sidebar-cloud-error" title={error}>
						<i className="fas fa-exclamation-triangle" aria-hidden="true"/>
						<span>{_('Failed to load cloud drive')}</span>
					</div>}
				</div>
			)}
		</div>
	</div>;
};

const mapStateToProps = (state: AppState) => {
	return {
		mainView: state.mainView,
		cloudDirectoryPrefix: state.cloudDirectoryPrefix,
		cloudDirectoryVersion: state.cloudDirectoryVersion,
	};
};

export default connect(mapStateToProps)(SidebarTopNav);
