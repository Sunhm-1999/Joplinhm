import { _ } from '@joplin/lib/locale';
import { getCodeBlockLanguageLabel, getCodeBlockLanguageOptions } from './codeBlockLanguages';
import type { AstNode, Editor } from 'hugerte';

const toolbarClass = 'joplin-code-block-toolbar';
const lineClass = 'joplin-code-block-line';
const codeClass = 'joplin-code-block-code';
const languageClass = 'joplin-code-block-language';

export interface CodeBlockElements {
	editable: HTMLElement;
	source: HTMLPreElement;
	pre: HTMLPreElement;
	code: HTMLElement;
}

const svg = (body: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;

const icons = {
	chevron: svg('<path d="m6 9 6 6 6-6"/>'),
	wrap: svg('<path d="M3 6h18"/><path d="M3 12h15a3 3 0 1 1 0 6h-4"/><path d="m16 16-2 2 2 2"/><path d="M3 18h7"/>'),
	copy: svg('<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>'),
};

export const getCodeBlockElements = (editable: Element): CodeBlockElements|null => {
	if (!editable.classList.contains('joplin-editable')) return null;

	const children = Array.from(editable.children);
	const source = children.find(child => child.tagName === 'PRE' && child.classList.contains('joplin-source'));
	const pre = children.find(child => child.tagName === 'PRE' && child.classList.contains('hljs'));
	if (!source || !pre) return null;

	const code = Array.from(pre.children).find(child => child.tagName === 'CODE');
	if (!code) return null;

	return {
		editable: editable as HTMLElement,
		source: source as HTMLPreElement,
		pre: pre as HTMLPreElement,
		code: code as HTMLElement,
	};
};

export const getCodeBlockText = (editable: Element) => {
	return getCodeBlockElements(editable)?.source.textContent ?? '';
};

// Split at the HTML level so that multi-line syntax spans stay balanced on each line.
const splitHighlightedLines = (html: string) => {
	const activeTags: string[] = [];
	const lines: string[] = [];
	let line = '';

	for (const part of html.split(/(<span\b[^>]*>|<\/span>|\n)/g)) {
		if (part === '\n') {
			lines.push(line + '</span>'.repeat(activeTags.length));
			line = activeTags.join('');
		} else {
			line += part;
			if (part.startsWith('<span')) activeTags.push(part);
			else if (part === '</span>') activeTags.pop();
		}
	}

	lines.push(line + '</span>'.repeat(activeTags.length));
	if (lines.length > 1 && lines[lines.length - 1] === '') lines.pop();

	return lines;
};

export const splitCodeIntoLines = (code: HTMLElement) => {
	if (code.querySelector(`.${lineClass}`)) return;

	const html = code.innerHTML;
	if (!html) return;

	const doc = code.ownerDocument;
	const lines: HTMLElement[] = [];

	for (const lineHtml of splitHighlightedLines(html)) {
		const line = doc.createElement('span');
		line.className = lineClass;

		if (lineHtml.length) {
			line.innerHTML = lineHtml;
		} else {
			line.appendChild(doc.createElement('br'));
		}

		lines.push(line);
	}

	code.replaceChildren(...lines);
};

const createButton = (doc: Document, action: string, label: string, iconHtml: string) => {
	const button = doc.createElement('button');
	button.type = 'button';
	button.className = 'joplin-code-block-button';
	button.setAttribute('data-joplin-code-action', action);
	button.setAttribute('aria-label', label);
	button.title = label;
	button.innerHTML = iconHtml;

	const labelElement = doc.createElement('span');
	labelElement.className = 'joplin-code-block-button-label';
	labelElement.textContent = label;
	button.appendChild(labelElement);

	return button;
};

const createLanguageSelect = (doc: Document, language: string) => {
	const select = doc.createElement('select');
	select.className = languageClass;
	select.setAttribute('aria-label', _('Language'));
	select.title = _('Language');

	const addOption = (value: string, label: string) => {
		const option = doc.createElement('option');
		option.value = value;
		option.textContent = label;
		select.appendChild(option);
	};

	addOption('', _('Plain Text'));

	const options = getCodeBlockLanguageOptions();
	for (const option of options) addOption(option.value, option.label);

	// The note may use an alias such as "js", which isn't a canonical language ID.
	if (language && !options.some(option => option.value === language)) {
		addOption(language, getCodeBlockLanguageLabel(language));
	}

	select.value = language;
	return select;
};

const createToolbar = (doc: Document, editable: HTMLElement, language: string) => {
	const toolbar = doc.createElement('div');
	toolbar.className = toolbarClass;
	toolbar.setAttribute('contenteditable', 'false');

	const badge = doc.createElement('span');
	badge.className = 'joplin-code-block-badge';
	badge.setAttribute('aria-hidden', 'true');
	badge.textContent = '{}';
	toolbar.appendChild(badge);

	const collapsed = editable.hasAttribute('data-joplin-code-collapsed');
	const toggleLabel = collapsed ? _('Expand code block') : _('Collapse code block');
	const toggleButton = createButton(doc, 'toggle', toggleLabel, icons.chevron);
	toggleButton.classList.add('joplin-code-block-toggle');
	toggleButton.setAttribute('aria-expanded', String(!collapsed));
	toggleButton.querySelector('.joplin-code-block-button-label')?.remove();
	toolbar.appendChild(toggleButton);

	const title = doc.createElement('span');
	title.className = 'joplin-code-block-title';
	title.textContent = _('Code Block');
	toolbar.appendChild(title);

	const spacer = doc.createElement('span');
	spacer.className = 'joplin-code-block-spacer';
	toolbar.appendChild(spacer);

	toolbar.appendChild(createLanguageSelect(doc, language));

	const wrapButton = createButton(doc, 'wrap', _('Auto wrap'), icons.wrap);
	wrapButton.setAttribute('aria-pressed', String(editable.hasAttribute('data-joplin-code-wrap')));
	toolbar.appendChild(wrapButton);

	const copyButton = createButton(doc, 'copy', _('Copy'), icons.copy);
	copyButton.title = _('Copy code');
	toolbar.appendChild(copyButton);

	return toolbar;
};

export const decorateCodeBlock = (editable: Element) => {
	const elements = getCodeBlockElements(editable);
	if (!elements) return false;

	editable.classList.add('joplin-code-block');

	const hasToolbar = Array.from(editable.children).some(child => child.classList.contains(toolbarClass));
	if (!hasToolbar) {
		const language = elements.source.getAttribute('data-joplin-language') || '';
		editable.insertBefore(createToolbar(editable.ownerDocument, editable as HTMLElement, language), elements.pre);
	}

	elements.code.classList.add(codeClass);
	splitCodeIntoLines(elements.code);
	return true;
};

export const decorateCodeBlocks = (container: Element) => {
	for (const editable of Array.from(container.querySelectorAll('.joplin-editable'))) {
		decorateCodeBlock(editable);
	}
};

const restoreOpenFenceNewline = (value: string) => {
	return value.startsWith('```') && !value.endsWith('\n') ? `${value}\n` : value;
};

const restoreCloseFenceNewline = (value: string) => {
	return /^`{3,}$/.test(value.trim()) && !value.startsWith('\n') ? `\n${value}` : value;
};

// HugeRTE trims leading and trailing whitespace from attribute values, but the
// fence newlines stored in `data-joplin-source-*` are needed for the Markdown
// round-trip. Restore them after parsing and before serializing.
export const addCodeBlockSourceAttributeFilters = (editor: Editor) => {
	const filterOpen = (nodes: AstNode[]) => {
		for (const node of nodes) {
			const value = node.attr('data-joplin-source-open');
			if (value) node.attr('data-joplin-source-open', restoreOpenFenceNewline(value));
		}
	};
	const filterClose = (nodes: AstNode[]) => {
		for (const node of nodes) {
			const value = node.attr('data-joplin-source-close');
			if (value) node.attr('data-joplin-source-close', restoreCloseFenceNewline(value));
		}
	};

	editor.parser.addAttributeFilter('data-joplin-source-open', filterOpen);
	editor.parser.addAttributeFilter('data-joplin-source-close', filterClose);
	editor.serializer.addAttributeFilter('data-joplin-source-open', filterOpen);
	editor.serializer.addAttributeFilter('data-joplin-source-close', filterClose);
};
