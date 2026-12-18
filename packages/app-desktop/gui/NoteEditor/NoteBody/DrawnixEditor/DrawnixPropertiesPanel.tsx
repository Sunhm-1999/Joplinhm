import * as React from 'react';
import { ATTACHED_ELEMENT_CLASS_NAME, PlaitBoard, ThemeColorMode, Transforms } from '@plait/core';
import { StrokeStyle } from '@plait/common';
import {
	getBranchColorByMindElement,
	getBranchWidthByMindElement,
	getDefaultFontSizeForMindElement,
	getFillByElement,
	getFontSizeByMindElement,
	getShapeByElement,
	getStrokeColorByElement,
	getStrokeStyleByElement,
	getStrokeWidthByElement,
	MindElement,
	MindElementShape,
	MindThemeColors,
	MindTransforms,
} from '@plait/mind';
import { FontSizes, getTextMarksByElement, TextTransforms } from '@plait/text-plugins';
import { _ } from '@joplin/lib/locale';

interface Props {
	board: PlaitBoard | null;
	themeColorMode: ThemeColorMode;
	selectedElements: MindElement[];
	onThemeChange: (mode: ThemeColorMode)=> void;
	onStyleChange: ()=> void;
}

const themeLabel = (mode: string) => {
	switch (mode) {
	case ThemeColorMode.default: return _('Default');
	case ThemeColorMode.colorful: return _('Colorful');
	case ThemeColorMode.soft: return _('Soft');
	case ThemeColorMode.retro: return _('Retro');
	case ThemeColorMode.dark: return _('Dark');
	case ThemeColorMode.starry: return _('Starry');
	default: return mode;
	}
};

const toColorInputValue = (color: string | null | undefined) => {
	if (!color) return '#ffffff';
	const value = color.trim();
	if (/^#[0-9a-f]{6}$/i.test(value)) return value;
	if (/^#[0-9a-f]{3}$/i.test(value)) {
		return `#${value[1]}${value[1]}${value[2]}${value[2]}${value[3]}${value[3]}`;
	}
	const match = value.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
	if (match) {
		return `#${[match[1], match[2], match[3]].map(part => {
			const value = Math.max(0, Math.min(255, Math.round(Number(part))));
			return value.toString(16).padStart(2, '0');
		}).join('')}`;
	}
	return '#ffffff';
};

const fontSizeOptions = [
	FontSizes.fontSize12,
	FontSizes.fontSize14,
	FontSizes.fontSize16,
	FontSizes.fontSize18,
	FontSizes.fontSize20,
	FontSizes.fontSize24,
	FontSizes.fontSize28,
	FontSizes.fontSize32,
];

const DrawnixPropertiesPanel = ({ board, themeColorMode, selectedElements, onThemeChange, onStyleChange }: Props) => {
	const firstElement = selectedElements.length ? selectedElements[0] : null;
	const canEdit = !!board && !!firstElement;
	const fill = canEdit ? getFillByElement(board, firstElement) : null;
	const strokeColor = canEdit ? getStrokeColorByElement(board, firstElement) : null;
	const strokeWidth = canEdit ? getStrokeWidthByElement(board, firstElement) : 0;
	const strokeStyle = canEdit ? getStrokeStyleByElement(board, firstElement) : StrokeStyle.solid;
	const shape = canEdit ? getShapeByElement(board, firstElement) : MindElementShape.roundRectangle;
	const fontSize = canEdit ? getFontSizeByMindElement(board, firstElement) : 14;
	const textColor = canEdit ? getTextMarksByElement(firstElement)?.color : null;
	const branchWidth = canEdit ? getBranchWidthByMindElement(board, firstElement) : 2;
	const branchColor = canEdit ? getBranchColorByMindElement(board, firstElement) : null;

	const refresh = () => {
		onStyleChange();
	};

	const setNodeProperty = (property: Partial<MindElement>) => {
		if (!board) return;
		for (const element of selectedElements) {
			const path = PlaitBoard.findPath(board, element);
			Transforms.setNode(board, property, path);
		}
		refresh();
	};

	const setFontSize = (value: FontSizes) => {
		if (!board) return;
		TextTransforms.setFontSize(board, value, element => {
			return MindElement.isMindElement(board, element) ? getDefaultFontSizeForMindElement(element) : 14;
		});
		refresh();
	};

	const setTextColor = (value: string | null) => {
		if (!board) return;
		TextTransforms.setTextColor(board, value);
		refresh();
	};

	const setShape = (value: MindElementShape) => {
		if (!board) return;
		MindTransforms.setShape(board, value);
		refresh();
	};

	const setBranchColor = (value: string) => {
		if (!board) return;
		MindTransforms.setBranchColor(board, value);
		refresh();
	};

	const setBranchWidth = (value: number) => {
		if (!board) return;
		MindTransforms.setBranchWidth(board, value);
		refresh();
	};

	const onNumberInput = (value: string, min: number, max: number, setter: (value: number)=> void) => {
		const parsed = Number(value);
		if (!Number.isFinite(parsed)) return;
		setter(Math.max(min, Math.min(max, parsed)));
	};

	return (
		<aside className={`drawnix-properties-panel ${ATTACHED_ELEMENT_CLASS_NAME}`} aria-label={_('Style')}>
			<div className="panel-title">{_('Style')}</div>

			<section className="panel-section">
				<div className="section-title">{_('Theme')}</div>
				<div className="theme-grid">
					{MindThemeColors.map(theme => {
						const mode = theme.mode as ThemeColorMode;
						const active = mode === themeColorMode;
						return (
							<button
								key={mode}
								type="button"
								className={`theme-card ${active ? '-active' : ''}`}
								aria-label={themeLabel(mode)}
								aria-pressed={active}
								onClick={() => onThemeChange(mode)}
							>
								<span className="theme-preview" style={{ backgroundColor: theme.boardBackground || '#ffffff' }}>
									{[0, 2, 4].map(index => (
										<span key={index} className="theme-swatch" style={{ backgroundColor: theme.branchColors[index] || theme.textColor }} />
									))}
								</span>
								<span className="theme-label">{themeLabel(mode)}</span>
							</button>
						);
					})}
				</div>
			</section>

			<section className="panel-section">
				<div className="section-title">
					{_('Selected node')}
					{selectedElements.length > 1 ? ` (${selectedElements.length})` : ''}
				</div>
				{!canEdit ? (
					<div className="empty-hint">{_('Select a mind map node to edit its style.')}</div>
				) : (
					<div className="node-properties">
						<label className="property-row">
							<span>{_('Fill')}</span>
							<input
								type="color"
								aria-label={_('Fill')}
								value={toColorInputValue(fill)}
								onChange={event => setNodeProperty({ fill: event.target.value })}
							/>
						</label>
						<label className="property-row">
							<span>{_('Border color')}</span>
							<input
								type="color"
								aria-label={_('Border color')}
								value={toColorInputValue(strokeColor)}
								onChange={event => setNodeProperty({ strokeColor: event.target.value })}
							/>
						</label>
						<label className="property-row">
							<span>{_('Border width')}</span>
							<input
								type="number"
								min={0}
								max={8}
								aria-label={_('Border width')}
								value={strokeWidth}
								onChange={event => onNumberInput(event.target.value, 0, 8, value => setNodeProperty({ strokeWidth: value }))}
							/>
						</label>
						<label className="property-row">
							<span>{_('Border style')}</span>
							<select
								aria-label={_('Border style')}
								value={strokeStyle}
								onChange={event => setNodeProperty({ strokeStyle: event.target.value as StrokeStyle })}
							>
								<option value={StrokeStyle.solid}>{_('Solid')}</option>
								<option value={StrokeStyle.dashed}>{_('Dashed')}</option>
								<option value={StrokeStyle.dotted}>{_('Dotted')}</option>
							</select>
						</label>
						<label className="property-row">
							<span>{_('Text color')}</span>
							<input
								type="color"
								aria-label={_('Text color')}
								value={toColorInputValue(textColor)}
								onChange={event => setTextColor(event.target.value)}
							/>
						</label>
						<label className="property-row">
							<span>{_('Font size')}</span>
							<select
								aria-label={_('Font size')}
								value={fontSize}
								onChange={event => setFontSize(event.target.value as FontSizes)}
							>
								{fontSizeOptions.map(size => <option key={size} value={size}>{size}</option>)}
							</select>
						</label>
						<label className="property-row">
							<span>{_('Branch color')}</span>
							<input
								type="color"
								aria-label={_('Branch color')}
								value={toColorInputValue(branchColor)}
								onChange={event => setBranchColor(event.target.value)}
							/>
						</label>
						<label className="property-row">
							<span>{_('Branch width')}</span>
							<input
								type="number"
								min={0}
								max={8}
								aria-label={_('Branch width')}
								value={branchWidth}
								onChange={event => onNumberInput(event.target.value, 0, 8, setBranchWidth)}
							/>
						</label>
						<div className="property-row">
							<span>{_('Node shape')}</span>
							<div className="segmented-control">
								<button
									type="button"
									className={shape === MindElementShape.roundRectangle ? '-active' : ''}
									aria-pressed={shape === MindElementShape.roundRectangle}
									onClick={() => setShape(MindElementShape.roundRectangle)}
								>
									{_('Round rectangle')}
								</button>
								<button
									type="button"
									className={shape === MindElementShape.underline ? '-active' : ''}
									aria-pressed={shape === MindElementShape.underline}
									onClick={() => setShape(MindElementShape.underline)}
								>
									{_('Underline')}
								</button>
							</div>
						</div>
					</div>
				)}
			</section>
			<div className="panel-hint">{_('Changes are saved automatically.')}</div>
		</aside>
	);
};

export default DrawnixPropertiesPanel;
