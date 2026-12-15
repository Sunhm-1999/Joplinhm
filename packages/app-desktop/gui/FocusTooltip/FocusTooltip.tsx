import * as React from 'react';
import { useEffect } from 'react';

interface Props {
	document: Document|null;
}

const interactiveSelector = 'button, [role="button"], a[href]';
const tooltipDelay = 350;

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

		let timer: number|null = null;
		let keyboardMode = false;

		const clearTimer = () => {
			if (timer !== null) {
				win.clearTimeout(timer);
				timer = null;
			}
		};

		const hide = () => {
			clearTimer();
			if (tooltip.matches(':popover-open')) tooltip.hidePopover();
		};

		const show = (control: HTMLElement, label: string) => {
			tooltip.textContent = label;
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
			hide();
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
			}, tooltipDelay);
		};

		const onFocusOut = () => {
			hide();
		};

		const onKeyDown = (event: KeyboardEvent) => {
			keyboardMode = true;
			if (event.key === 'Escape') hide();
		};

		const onPointerDown = () => {
			keyboardMode = false;
			hide();
		};

		const onViewportChange = () => {
			hide();
		};

		doc.addEventListener('focusin', onFocusIn, true);
		doc.addEventListener('focusout', onFocusOut, true);
		win.addEventListener('keydown', onKeyDown, true);
		win.addEventListener('pointerdown', onPointerDown, true);
		win.addEventListener('scroll', onViewportChange, true);
		win.addEventListener('resize', onViewportChange);
		win.addEventListener('blur', onViewportChange);

		return () => {
			hide();
			doc.removeEventListener('focusin', onFocusIn, true);
			doc.removeEventListener('focusout', onFocusOut, true);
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
