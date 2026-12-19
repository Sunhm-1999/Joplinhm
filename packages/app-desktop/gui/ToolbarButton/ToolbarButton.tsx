import * as React from 'react';
import { ToolbarButtonInfo } from '@joplin/lib/services/commands/ToolbarButtonUtils';
import { _ } from '@joplin/lib/locale';

interface Props {
	readonly themeId: number;
	readonly toolbarButtonInfo?: ToolbarButtonInfo;
	readonly title?: string;
	readonly tooltip?: string;
	readonly iconName?: string;
	readonly disabled?: boolean;
	readonly backgroundHover?: boolean;
	readonly tabIndex?: number;
	readonly active?: boolean;

	buttonRef?: React.Ref<HTMLButtonElement>;
}

function isFontAwesomeIcon(iconName: string) {
	const s = iconName.split(' ');
	return s.length === 2 && ['fa', 'fas'].includes(s[0]);
}

function getProp(props: Props, name: string, defaultValue: unknown = null) {
	if (props.toolbarButtonInfo && (name in props.toolbarButtonInfo)) return (props.toolbarButtonInfo as unknown as Record<string, unknown>)[name];
	if (!(name in props)) return defaultValue;
	return (props as unknown as Record<string, unknown>)[name];
}

export default function ToolbarButton(props: Props) {
	const title = getProp(props, 'title', '') as string;
	const tooltip = getProp(props, 'tooltip', title) as string;
	const accessibleLabel = title && tooltip && title !== tooltip && !tooltip.includes(title) ? _('%s (%s)', tooltip, title) : (tooltip || title);

	let icon = null;
	const iconName = getProp(props, 'iconName') as string;
	if (iconName) {
		const iconProps: React.HTMLProps<HTMLDivElement> = {
			'aria-hidden': true,
			role: 'img',
			className: `toolbar-icon ${title ? '-has-title' : ''} ${iconName}`,
		};
		icon = isFontAwesomeIcon(iconName) ? <i {...iconProps} /> : <span {...iconProps} />;
	}

	// Keep this for legacy compatibility but for consistency we should use "disabled" prop
	let isEnabled = getProp(props, 'enabled', null);
	if (isEnabled === null) isEnabled = true;
	if (props.disabled) isEnabled = false;

	const classes = ['button', 'toolbar-button'];
	if (!isEnabled) classes.push('disabled');
	if (title) classes.push('-has-title');
	const active = getProp(props, 'active', null) as boolean|null;
	if (active) classes.push('-active');

	const onClick = getProp(props, 'onClick') as (()=> void) | undefined;
	const style: React.CSSProperties = {
		whiteSpace: 'nowrap',
		overflow: 'hidden',
		textOverflow: 'ellipsis' };
	const disabled = !isEnabled;

	return (
		<button
			className={classes.join(' ')}
			title={accessibleLabel}
			onClick={() => {
				if (isEnabled && onClick) onClick();
			}}
			ref={props.buttonRef}

			// At least on MacOS, the disabled HTML prop isn't sufficient for the screen reader
			// to read the element as disable. For this, aria-disabled is necessary.
			disabled={disabled}
			aria-label={accessibleLabel}
			aria-disabled={!isEnabled}
			aria-pressed={active === null ? undefined : active}
			tabIndex={props.tabIndex}
		>
			{icon}
			<span style={style}>{title}</span>
		</button>
	);
}
