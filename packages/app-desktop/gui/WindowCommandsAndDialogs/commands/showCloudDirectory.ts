import { CommandRuntime, CommandDeclaration } from '@joplin/lib/services/CommandService';
import { _ } from '@joplin/lib/locale';

export const declaration: CommandDeclaration = {
	name: 'showCloudDirectory',
	label: () => _('Cloud drive'),
	iconName: 'fas fa-cloud',
};

export const runtime = (): CommandRuntime => {
	return {
		execute: async (context) => {
			context.dispatch({
				type: 'CLOUD_DIRECTORY_OPEN',
				prefix: '',
			});
		},
	};
};
