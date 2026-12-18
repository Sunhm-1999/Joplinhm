import { CommandContext, CommandDeclaration, CommandRuntime } from '@joplin/lib/services/CommandService';
import { _ } from '@joplin/lib/locale';

export const declaration: CommandDeclaration = {
	name: 'showNoteEditor',
	label: () => _('Edit'),
	iconName: 'fas fa-pen',
};

export const runtime = (): CommandRuntime => {
	return {
		execute: async (context: CommandContext) => {
			context.dispatch({
				type: 'EDITOR_CODE_VIEW_CHANGE',
				value: false,
			});
			context.dispatch({
				type: 'NOTE_VISIBLE_PANES_SET',
				panes: ['editor'],
			});
		},

		enabledCondition: 'oneNoteSelected && !notesAreBeingSaved',
	};
};
