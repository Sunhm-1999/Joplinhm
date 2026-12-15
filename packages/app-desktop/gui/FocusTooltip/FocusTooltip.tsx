import * as React from 'react';
import { useEffect } from 'react';
import shim from '@joplin/lib/shim';

interface Props {
	document: Document|null;
}

interface ParsedTooltipLabel {
	text: string;
	shortcut: string;
}

const interactiveSelector = 'button, [role="button"], a[href]';
const focusTooltipDelay = 350;
const hoverTooltipDelay = 200;
const shortcutRegex = /\(((?:(?:Cmd|Command|Ctrl|Control|Alt|Option|Shift)\+)+[^()]+)\)/;

const macShortcutSymbols: Record<string, string> = {
	Cmd: '⌘',
	Command: '⌘',
	Option: '⌥',
	Alt: '⌥',
	Shift: '⇧',
	Ctrl: '⌃',
	Control: '⌃',
};

function getControl(target: EventTarget|null) {
	if (!target || typeof (target as Element).closest !== 'function') return null;
	return (target as Element).closest(interactiveSelector) as HTMLElement|null;
}

function getTooltipLabel(control: HTMLElement) {
	const text = (control.innerText ?? '').replace(/\s+/g, ' ').trim();
	const label = control.getAttribute('aria-label') || control.getAttribute('title') || '';
	if (!label || label.replace(/\s+/g, ' ').trim() === text) return '';
	return label;
}

function parseTooltipLabel(label: string): ParsedTooltipLabel {
	const match = label.match(shortcutRegex);
	if (!match) return { text: label, shortcut: '' };
	const text = label.replace(match[0], '').replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim();
	return { text, shortcut: match[1] };
}

function formatShortcut(shortcut: string, isMac: boolean) {
	if (!isMac) return shortcut;
	return shortcut.split('+').map(part => macShortcutSymbols[part] ?? part).join(' ');
}

const FocusTooltip: React.FC<Props> = props => {
	useEffect(() => {
		const doc = props.document;
		const win = doc?.defaultView;
		if (!doc || !win || !doc.body) return () => {};

		const tooltip = doc.createElement('div');
		tooltip.className = 'joplin-focus-tooltip';
		tooltip.setAttribute('popover', 'manual');
		tooltip.setAttribute('aria-hidden', 'true');
		doc.body.appendChild(tooltip);

		const isMac = shim.isMac();
		const originalTitles = new WeakMap<HTMLElement, string>();
		let titleSuppressedControl: HTMLElement|null = null;
		let timer: number|null = null;
		let keyboardMode = false;
		let hoveredControl: HTMLElement|null = null;

		const clearTimer = () => {
			if (timer !== null) {
				win.clearTimeout(timer);
				timer = null;
			}
		};

		const restoreNativeTitle = () => {
			if (!titleSuppressedControl) return;
			const control = titleSuppressedControl;
			const originalTitle = originalTitles.get(control);
			if (originalTitle !== undefined && !control.hasAttribute('title')) {
				control.setAttribute('title', originalTitle);
			}
			originalTitles.delete(control);
			titleSuppressedControl = null;
		};

		const suppressNativeTitle = (control: HTMLElement) => {
			if (!control.hasAttribute('aria-label')) return;
			const originalTitle = control.getAttribute('title');
			if (originalTitle === null) return;
			originalTitles.set(control, originalTitle);
			control.removeAttribute('title');
			titleSuppressedControl = control;
		};

		const closeTooltip = () => {
			clearTimer();
			if (tooltip.matches(':popover-open')) tooltip.hidePopover();
			restoreNativeTitle();
		};

		const renderContent = (label: string) => {
			tooltip.textContent = '';
			const parsed = parseTooltipLabel(label);
			const text = doc.createElement('div');
			text.textContent = parsed.text;
			tooltip.appendChild(text);

			if (parsed.shortcut) {
				const shortcut = doc.createElement('div');
				shortcut.className = 'shortcut';
				shortcut.textContent = formatShortcut(parsed.shortcut, isMac);
				tooltip.appendChild(shortcut);
			}
		};

		const show = (control: HTMLElement, label: string) => {
			closeTooltip();
			suppressNativeTitle(control);
			renderContent(label);
			if (!tooltip.matches(':popover-open')) tooltip.showPopover();

			const rect = control.getBoundingClientRect();
			const tooltipRect = tooltip.getBoundingClientRect();
			const margin = 8;
			const viewportWidth = doc.documentElement.clientWidth;
			const viewportHeight = doc.documentElement.clientHeight;
			let left = rect.left + rect.width / 2 - tooltipRect.width / 2;
			left = Math.max(margin, Math.min(left, viewportWidth - tooltipRect.width - margin));
			let top = rect.bottom + margin;
			if (top + tooltipRect.height > viewportHeight - margin) {
				top = rect.top - tooltipRect.height - margin;
			}
			top = Math.max(margin, top);

			tooltip.style.left = `${Math.round(left)}px`;
			tooltip.style.top = `${Math.round(top)}px`;
		};

		const onFocusIn = (event: FocusEvent) => {
			closeTooltip();
			if (!keyboardMode) return;

			const control = getControl(event.target);
			if (!control) return;

			timer = win.setTimeout(() => {
				timer = null;
				if (!keyboardMode || (doc.activeElement !== control && !control.contains(doc.activeElement))) return;
				if (!control.matches(':focus-visible')) return;

				const label = getTooltipLabel(control);
				if (!label) return;

				show(control, label);
			}, focusTooltipDelay);
		};

		const onFocusOut = () => {
			closeTooltip();
		};

		const onKeyDown = (event: KeyboardEvent) => {
			keyboardMode = true;
			if (event.key === 'Escape') closeTooltip();
		};

		const onPointerDown = () => {
			keyboardMode = false;
			hoveredControl = null;
			closeTooltip();
		};

		const onPointerOver = (event: PointerEvent) => {
			if (event.pointerType === 'touch') return;

			const control = getControl(event.target);
			if (!control || control === hoveredControl) return;

			closeTooltip();
			hoveredControl = control;
			timer = win.setTimeout(() => {
				timer = null;
				if (hoveredControl !== control || !control.isConnected || !control.matches(':hover')) return;

				const label = getTooltipLabel(control);
				if (!label) return;

				show(control, label);
			}, hoverTooltipDelay);
		};

		const onPointerOut = (event: PointerEvent) => {
			const control = getControl(event.target);
			if (!control) return;

			const related = event.relatedTarget as Node|null;
			if (related && control.contains(related)) return;

			if (hoveredControl === control) {
				hoveredControl = null;
				closeTooltip();
			}
		};

		const onViewportChange = () => {
			hoveredControl = null;
			closeTooltip();
		};

		doc.addEventListener('focusin', onFocusIn, true);
		doc.addEventListener('focusout', onFocusOut, true);
		doc.addEventListener('pointerover', onPointerOver, true);
		doc.addEventListener('pointerout', onPointerOut, true);
		win.addEventListener('keydown', onKeyDown, true);
		win.addEventListener('pointerdown', onPointerDown, true);
		win.addEventListener('scroll', onViewportChange, true);
		win.addEventListener('resize', onViewportChange);
		win.addEventListener('blur', onViewportChange);

		return () => {
			closeTooltip();
			doc.removeEventListener('focusin', onFocusIn, true);
			doc.removeEventListener('focusout', onFocusOut, true);
			doc.removeEventListener('pointerover', onPointerOver, true);
			doc.removeEventListener('pointerout', onPointerOut, true);
			win.removeEventListener('keydown', onKeyDown, true);
			win.removeEventListener('pointerdown', onPointerDown, true);
			win.removeEventListener('scroll', onViewportChange, true);
			win.removeEventListener('resize', onViewportChange);
			win.removeEventListener('blur', onViewportChange);
			tooltip.remove();
		};
	}, [props.document]);

	return null;
};

export default FocusTooltip;
