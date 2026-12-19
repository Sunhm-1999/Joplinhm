import CommandService, { CommandContext, CommandDeclaration, CommandRuntime } from '@joplin/lib/services/CommandService';
import { _ } from '@joplin/lib/locale';
import { Options } from './openFolderDialog';
import LocalVaultService from '@joplin/lib/services/localVault/LocalVaultService';

export const declaration: CommandDeclaration = {
	name: 'newFolder',
	label: () => _('New directory'),
	iconName: 'fa-book',
};

export const runtime = (): CommandRuntime => {
	return {
		execute: async (_context: CommandContext, parentId: string = null) => {
			if (!parentId) {
				parentId = await LocalVaultService.instance().getRootFolderId();
			}

			const options: Options = {
				isNew: true,
				parentId: parentId,
			};

			void CommandService.instance().execute('openFolderDialog', options);
		},
		enabledCondition: '!folderIsReadOnly',
	};
};
