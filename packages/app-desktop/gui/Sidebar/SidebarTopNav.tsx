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
	const [expanded, setExpanded] = useState<Record<string, boolean>>({ '': true });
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
			<span className="sidebar-cloud-toggle-placeholder"/>
			<button
				type="button"
				className="sidebar-cloud-folder-label"
				title={`${file.name} - ${_('Double-click to preview')}`}
				onClick={() => openFolder(cloudParentPrefix(file.key))}
				onDoubleClick={() => openCloudFilePreview(props.dispatch, file)}
			>
				<i className="far fa-file-alt" aria-hidden="true"/>
				<span>{file.name}</span>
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
			<div className={`sidebar-cloud-folder-row ${isSelected ? '-selected' : ''}`} role="treeitem" aria-selected={isSelected}>
				{hasChildren ? (
					<button
						type="button"
						className="sidebar-cloud-toggle"
						onClick={() => toggleFolder(folder.key)}
						title={isExpanded ? _('Collapse') : _('Expand')}
						aria-label={isExpanded ? _('Collapse') : _('Expand')}
						aria-expanded={isExpanded}
					>
						<i className={`fas fa-caret-${isExpanded ? 'down' : 'right'}`} aria-hidden="true"/>
					</button>
				) : <span className="sidebar-cloud-toggle-placeholder"/>}
				<button
					type="button"
					className="sidebar-cloud-folder-label"
					onClick={() => openFolder(folder.key)}
				>
					<i className="far fa-folder" aria-hidden="true"/>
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
		<button
			type="button"
			className={`sidebar-top-nav-item ${props.mainView === 'home' ? '-selected' : ''}`}
			onClick={() => props.dispatch({ type: 'MAIN_VIEW_SET', view: 'home' })}
		>
			<span className="sidebar-top-nav-toggle-placeholder"/>
			<i className="fas fa-home" aria-hidden="true"/>
			<span>{_('Home')}</span>
		</button>
		<div className="sidebar-top-nav-cloud">
			<div className={`sidebar-top-nav-item -cloud ${props.mainView === 'cloud' && !normalizeRelativePrefix(props.cloudDirectoryPrefix) ? '-selected' : ''}`}>
				<button
					type="button"
					className="sidebar-cloud-toggle"
					onClick={() => toggleFolder('')}
					title={rootExpanded ? _('Collapse') : _('Expand')}
					aria-label={rootExpanded ? _('Collapse') : _('Expand')}
					aria-expanded={rootExpanded}
				>
					<i className={`fas fa-caret-${rootExpanded ? 'down' : 'right'}`} aria-hidden="true"/>
				</button>
				<button
					type="button"
					className="sidebar-top-nav-cloud-label"
					onClick={() => openFolder('')}
				>
					<i className="fas fa-cloud" aria-hidden="true"/>
					<span>{_('Cloud drive')}</span>
				</button>
			</div>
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
