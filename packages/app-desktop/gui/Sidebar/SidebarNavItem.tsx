import * as React from 'react';

interface Props {
	icon: React.ReactNode;
	label: string;
	selected?: boolean;
	expanded?: boolean;
	onClick: React.MouseEventHandler<HTMLButtonElement>;
	onDoubleClick?: React.MouseEventHandler<HTMLButtonElement>;
	folderId?: string;
	labelId?: string;
	tabIndex?: number;
	extra?: React.ReactNode;
}

const SidebarNavItem: React.FC<Props> = props => {
	return <div className={`sidebar-nav-item ${props.selected ? '-selected' : ''}`}>
		<button
			type="button"
			className="sidebar-nav-label"
			onClick={props.onClick}
			onDoubleClick={props.onDoubleClick}
			tabIndex={props.tabIndex}
			data-folder-id={props.folderId}
			aria-expanded={props.expanded}
		>
			<span className="sidebar-nav-icon">{props.icon}</span>
			<span className="sidebar-nav-label-text" id={props.labelId}>{props.label}</span>
		</button>
		{props.extra}
	</div>;
};

export default SidebarNavItem;
