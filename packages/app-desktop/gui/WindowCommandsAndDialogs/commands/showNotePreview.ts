import { CommandContext, CommandDeclaration, CommandRuntime } from '@joplin/lib/services/CommandService';
import { _ } from '@joplin/lib/locale';

export const declaration: CommandDeclaration = {
	name: 'showNotePreview',
	label: () => _('Preview'),
	iconName: 'fas fa-eye',
};

export const runtime = (): CommandRuntime => {
	return {
		execute: async (context: CommandContext) => {
			context.dispatch({
				type: 'EDITOR_CODE_VIEW_CHANGE',
				value: true,
			});
			context.dispatch({
				type: 'NOTE_VISIBLE_PANES_SET',
				panes: ['viewer'],
			});
		},

		enabledCondition: 'oneNoteSelected && !notesAreBeingSaved',
	};
};
