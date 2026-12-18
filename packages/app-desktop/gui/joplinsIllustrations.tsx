import * as React from 'react';
import { ThemeAppearance } from '@joplin/lib/themes/type';
import { themeStyle } from '@joplin/lib/theme';

interface IllustrationProps {
	themeId: number;
}

// Brand illustration palette; see docs/design/joplins-visual-system.md.
const paletteFor = (themeId: number) => {
	const dark = themeStyle(themeId).appearance === ThemeAppearance.Dark;
	return dark ? {
		ink: '#C7E4D5',
		primary: '#86D5B7',
		paper: '#121B16',
		soft: '#1C3A2F',
		softAlt: '#14231C',
		accent: '#D9E770',
		muted: '#405448',
	} : {
		ink: '#1B2620',
		primary: '#0F5E4B',
		paper: '#FFFFFF',
		soft: '#DDEFE5',
		softAlt: '#F2F9F5',
		accent: '#DFEA84',
		muted: '#B1BFB5',
	};
};

export const HomeEmptyIllustration: React.FC<IllustrationProps> = ({ themeId }) => {
	const p = paletteFor(themeId);
	return <svg className='joplins-illustration home-empty-illustration' viewBox='0 0 360 260' aria-hidden='true'>
		<path d='M58 170C50 114 88 70 142 56c52-14 114 0 150 38 38 40 32 94-8 122-40 28-104 34-154 20-34-9-64-34-72-66Z' fill={p.softAlt}/>
		<g transform='rotate(-7 180 142)'>
			<rect x='108' y='62' width='146' height='170' rx='16' fill={p.soft} stroke={p.ink} strokeWidth='3'/>
		</g>
		<g transform='rotate(3 188 140)'>
			<path d='M150 52h84l28 28v120a20 20 0 0 1-20 20h-92a20 20 0 0 1-20-20V72a20 20 0 0 1 20-20Z' fill={p.paper} stroke={p.ink} strokeWidth='3'/>
			<path d='M234 52v28h28Z' fill={p.soft} stroke={p.ink} strokeWidth='3' strokeLinejoin='round'/>
			<path d='M154 52h14v44l-7-7-7 7Z' fill={p.primary} stroke={p.ink} strokeWidth='2.5' strokeLinejoin='round'/>
			<rect x='154' y='112' width='88' height='7' rx='3.5' fill={p.muted}/>
			<rect x='154' y='132' width='70' height='7' rx='3.5' fill={p.muted}/>
			<rect x='154' y='152' width='80' height='7' rx='3.5' fill={p.muted}/>
			<rect x='154' y='172' width='48' height='7' rx='3.5' fill={p.muted}/>
		</g>
		<circle cx='294' cy='66' r='17' fill={p.accent} stroke={p.ink} strokeWidth='3'/>
		<g>
			<path d='M72 220c-8-16-6-32 4-44 12 12 14 29 6 44Z' fill={p.soft} stroke={p.ink} strokeWidth='3' strokeLinejoin='round'/>
			<path d='M78 226c4-18 16-30 32-34-2 18-14 31-32 34Z' fill={p.accent} stroke={p.ink} strokeWidth='3' strokeLinejoin='round'/>
			<path d='M77 224c2-17 4-32 9-46' fill='none' stroke={p.ink} strokeWidth='3' strokeLinecap='round'/>
		</g>
	</svg>;
};

export const CloudEmptyIllustration: React.FC<IllustrationProps> = ({ themeId }) => {
	const p = paletteFor(themeId);
	return <svg className='joplins-illustration cloud-empty-illustration' viewBox='0 0 360 260' aria-hidden='true'>
		<path d='M54 174C44 116 84 68 138 56c52-12 112 2 148 40 38 40 34 96-6 124-42 30-116 32-170 16-32-10-50-34-56-62Z' fill={p.softAlt}/>
		<path d='M124 164c-20 0-36-16-36-36 0-19 14-34 33-36 7-27 31-46 59-46 32 0 59 22 65 53 24 1 42 20 42 44 0 12-10 21-22 21H124Z' fill={p.soft} stroke={p.ink} strokeWidth='3' strokeLinejoin='round'/>
		<g transform='rotate(-5 176 194)'>
			<rect x='138' y='150' width='80' height='98' rx='10' fill={p.paper} stroke={p.ink} strokeWidth='3'/>
			<rect x='152' y='170' width='50' height='6' rx='3' fill={p.muted}/>
			<rect x='152' y='186' width='38' height='6' rx='3' fill={p.muted}/>
			<rect x='152' y='202' width='46' height='6' rx='3' fill={p.muted}/>
		</g>
		<g transform='rotate(8 226 198)'>
			<rect x='184' y='162' width='78' height='96' rx='10' fill={p.paper} stroke={p.ink} strokeWidth='3'/>
			<rect x='198' y='182' width='46' height='6' rx='3' fill={p.muted}/>
			<rect x='198' y='198' width='34' height='6' rx='3' fill={p.muted}/>
			<rect x='198' y='214' width='42' height='6' rx='3' fill={p.muted}/>
		</g>
		<g transform='rotate(-4 86 206)'>
			<path d='M36 184h34l10 11h37a14 14 0 0 1 14 14v26a14 14 0 0 1-14 14H36a14 14 0 0 1-14-14v-37a14 14 0 0 1 14-14Z' fill={p.accent} stroke={p.ink} strokeWidth='3' strokeLinejoin='round'/>
		</g>
		<g fill={p.muted}>
			<circle cx='148' cy='190' r='3'/>
			<circle cx='156' cy='176' r='3'/>
			<circle cx='160' cy='160' r='3'/>
		</g>
	</svg>;
};
