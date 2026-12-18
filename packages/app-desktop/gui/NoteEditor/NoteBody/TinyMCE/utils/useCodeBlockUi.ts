import { RefObject, useEffect } from 'react';
import type { Editor } from 'hugerte';
import { DispatchDidUpdateCallback, TinyMceEditorEvents } from './types';
import { MarkupToHtmlHandler } from '../../../utils/types';
import { MarkupToHtml } from '@joplin/renderer';
import { getGlobalSettings } from '@joplin/renderer/types';
import Setting from '@joplin/lib/models/Setting';
import { _ } from '@joplin/lib/locale';
import { clipboard } from 'electron';
import { decorateCodeBlocks, getCodeBlockElements, getCodeBlockText } from './codeBlockUi';

interface Props {
	editor: Editor|null;
	markupToHtml: RefObject<MarkupToHtmlHandler>;
	dispatchDidUpdate: DispatchDidUpdateCallback;
}

const toolbarSelector = '.joplin-code-block-toolbar';

export default function useCodeBlockUi({ editor, markupToHtml, dispatchDidUpdate }: Props) {
	useEffect(() => {
		if (!editor) return () => {};

		const win = editor.getWin();
		const body = editor.getBody();
		if (!body) return () => {};

		let disposed = false;
		let decorationScheduled = false;
		let decorationTimeout = 0;

		const decorate = () => {
			if (disposed) return;
			decorateCodeBlocks(body);
		};

		const scheduleDecoration = () => {
			if (disposed || decorationScheduled) return;
			decorationScheduled = true;
			decorationTimeout = win.setTimeout(() => {
				decorationScheduled = false;
				decorate();
			}, 0);
		};

		decorate();

		const observer = new MutationObserver(scheduleDecoration);
		observer.observe(body, { childList: true, subtree: true });

		const setToggleState = (editable: HTMLElement, button: Element) => {
			const collapsed = editable.hasAttribute('data-joplin-code-collapsed');
			const label = collapsed ? _('Expand code block') : _('Collapse code block');
			button.setAttribute('aria-expanded', String(!collapsed));
			button.setAttribute('aria-label', label);
			(button as HTMLElement).title = label;
		};

		const changeLanguage = async (editable: HTMLElement, language: string) => {
			const elements = getCodeBlockElements(editable);
			if (!elements) return;

			const oldLanguage = elements.source.getAttribute('data-joplin-language') || '';
			if (oldLanguage === language) return;

			const markdown = `\n\`\`\`${language}\n${elements.source.textContent}\n\`\`\`\n`;
			const result = await markupToHtml.current(MarkupToHtml.MARKUP_LANGUAGE_MARKDOWN, markdown, {
				bodyOnly: true,
				globalSettings: getGlobalSettings(Setting),
			});

			if (disposed || !editable.isConnected) return;

			const temp = editable.ownerDocument.createElement('div');
			temp.innerHTML = result.html;
			const newEditable = temp.querySelector('.joplin-editable');
			if (!newEditable) return;

			editable.innerHTML = newEditable.innerHTML;
			editor.fire(TinyMceEditorEvents.JoplinChange);
			dispatchDidUpdate(editor);
		};

		const copyCode = async (button: HTMLElement, editable: HTMLElement) => {
			try {
				clipboard.writeText(getCodeBlockText(editable));
			} catch (error) {
				return;
			}

			const labelElement = button.querySelector('.joplin-code-block-button-label');
			if (!labelElement) return;

			labelElement.textContent = _('Copied');
			button.classList.add('joplin-code-block-button--copied');

			win.setTimeout(() => {
				if (button.isConnected) {
					labelElement.textContent = _('Copy');
					button.classList.remove('joplin-code-block-button--copied');
				}
			}, 1500);
		};

		const onClick = (event: Event) => {
			const target = event.target as Element;
			const button = target?.closest?.('[data-joplin-code-action]') as HTMLElement|null;
			if (!button) return;

			const editable = button.closest('.joplin-code-block') as HTMLElement|null;
			if (!editable) return;

			event.preventDefault();
			event.stopPropagation();

			const action = button.getAttribute('data-joplin-code-action');
			if (action === 'toggle') {
				editable.toggleAttribute('data-joplin-code-collapsed');
				setToggleState(editable, button);
			} else if (action === 'wrap') {
				const wrapped = editable.toggleAttribute('data-joplin-code-wrap');
				button.setAttribute('aria-pressed', String(wrapped));
			} else if (action === 'copy') {
				void copyCode(button, editable);
			}
		};

		const onChange = (event: Event) => {
			const select = event.target as HTMLSelectElement;
			if (!select?.classList?.contains('joplin-code-block-language')) return;

			const editable = select.closest('.joplin-code-block') as HTMLElement|null;
			if (!editable) return;

			void changeLanguage(editable, select.value);
		};

		const stopToolbarEvent = (event: Event) => {
			const target = event.target as Element;
			if (target?.closest?.(toolbarSelector)) event.stopPropagation();
		};

		const onDoubleClick = (event: Event) => {
			const target = event.target as Element;
			if (target?.closest?.(toolbarSelector)) {
				event.preventDefault();
				event.stopPropagation();
			}
		};

		body.addEventListener('click', onClick, true);
		body.addEventListener('change', onChange, true);
		body.addEventListener('mousedown', stopToolbarEvent, true);
		body.addEventListener('dblclick', onDoubleClick, true);

		return () => {
			disposed = true;
			win.clearTimeout(decorationTimeout);
			observer.disconnect();
			body.removeEventListener('click', onClick, true);
			body.removeEventListener('change', onChange, true);
			body.removeEventListener('mousedown', stopToolbarEvent, true);
			body.removeEventListener('dblclick', onDoubleClick, true);
		};
	}, [editor, markupToHtml, dispatchDidUpdate]);
}
