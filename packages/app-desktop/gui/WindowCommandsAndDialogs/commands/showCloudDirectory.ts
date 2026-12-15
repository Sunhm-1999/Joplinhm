import { CommandRuntime, CommandDeclaration } from '@joplin/lib/services/CommandService';
import { _ } from '@joplin/lib/locale';
import { WindowControl } from '../utils/useWindowControl';

export const declaration: CommandDeclaration = {
	name: 'showCloudDirectory',
	label: () => _('Cloud directory'),
	iconName: 'fas fa-cloud',
};

export const runtime = (comp: WindowControl): CommandRuntime => {
	return {
		execute: async () => {
			comp.setState({
				cloudDirectoryDialogOptions: {
					visible: true,
				},
			});
		},
	};
};
