import { MarkupLanguage } from '@joplin/renderer';

export interface DialogState {
	noteContentPropertiesDialogOptions: {
		visible: boolean;
		noteId?: string;
		text?: string;
		markupLanguage?: MarkupLanguage;
	};
	notePropertiesDialogOptions: {
		visible: boolean;
		noteId?: string;
		onRevisionLinkClick?: ()=> void;
	};
	promptOptions: {
		inputType?: string;
		buttons?: unknown[];
		description?: string;
		label?: string;
		value?: string;
		autocomplete?: unknown;
		onClose?: (answer: unknown, buttonType: unknown)=> void;
	}|null;
}
