import * as React from 'react';
import { StyledRoot } from './styles';
import { _ } from '@joplin/lib/locale';
import FolderAndTagList from './FolderAndTagList';
import SidebarTopNav from './SidebarTopNav';

const SidebarComponent = () => {
	return (
		<StyledRoot className='sidebar _scrollbar2' role='navigation' aria-label={_('Sidebar')}>
			<SidebarTopNav/>
			<div style={{ flex: 1 }}><FolderAndTagList/></div>
		</StyledRoot>
	);
};

export default SidebarComponent;
