import * as React from 'react';
import { MouseEventHandler } from 'react';
import ExpandIcon from './ExpandIcon';
import EmptyExpandLink from './EmptyExpandLink';
import { _ } from '@joplin/lib/locale';

interface ExpandLinkProps {
	folderId: string;
	hasChildren: boolean;
	isExpanded: boolean;
	className: string;
	onClick: MouseEventHandler<HTMLElement>;
}

const ExpandLink: React.FC<ExpandLinkProps> = props => {
	const label = props.isExpanded ? _('Collapse directory') : _('Expand directory');

	return props.hasChildren ? (
		<a
			className={`sidebar-expand-link ${props.className}`}
			data-folder-id={props.folderId}
			onClick={props.onClick}
			role='button'
			aria-label={label}
			aria-expanded={props.isExpanded}
			title={label}
		>
			<ExpandIcon isVisible={true} isExpanded={props.isExpanded} />
		</a>
	) : (
		<EmptyExpandLink className={props.className}/>
	);
};

export default ExpandLink;
