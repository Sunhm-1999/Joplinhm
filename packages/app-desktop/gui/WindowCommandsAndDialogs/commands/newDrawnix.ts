import { CommandRuntime, CommandDeclaration } from '@joplin/lib/services/CommandService';
import { _ } from '@joplin/lib/locale';
import { newDrawnixBody } from '@joplin/lib/services/drawnix';
import { createNoteInActiveFolder, newNoteEnabledConditions } from './newNote';

export const declaration: CommandDeclaration = {
	name: 'newDrawnix',
	label: () => _('Create Drawnix board'),
	iconName: 'fa-th',
};

export const runtime = (): CommandRuntime => {
	return {
		execute: async (_context, title?: string) => {
			await createNoteInActiveFolder({
				title: title || _('Untitled Drawnix board'),
				body: newDrawnixBody(),
				updateGeolocation: false,
			});
		},
		enabledCondition: newNoteEnabledConditions,
	};
};
