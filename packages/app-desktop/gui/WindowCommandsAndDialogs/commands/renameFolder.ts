import { CommandRuntime, CommandDeclaration, CommandContext } from '@joplin/lib/services/CommandService';
import { _ } from '@joplin/lib/locale';
import Folder from '@joplin/lib/models/Folder';
import bridge from '../../../services/bridge';
import { WindowControl } from '../utils/useWindowControl';
import LocalVaultService from '@joplin/lib/services/localVault/LocalVaultService';

export const declaration: CommandDeclaration = {
	name: 'renameFolder',
	label: () => _('Rename directory'),
};

export const runtime = (comp: WindowControl): CommandRuntime => {
	return {
		execute: async (context: CommandContext, folderId: string = null) => {
			folderId = folderId || context.state.selectedFolderId;
			const rootFolderId = await LocalVaultService.instance().getRootFolderId();
			if (folderId === rootFolderId) return;

			const folder = await Folder.load(folderId);

			if (folder) {
				comp.setState({
					promptOptions: {
						label: _('Rename directory:'),
						value: folder.title,
						onClose: async (answer: unknown) => {
							if (answer !== null) {
								try {
									folder.title = answer as string;
									await Folder.save(folder, { fields: ['title'], userSideValidation: true });
								} catch (error) {
									bridge().showErrorMessageBox(error.message);
								}
							}
							comp.setState({ promptOptions: null });
						},
					},
				});
			}
		},
	};
};
