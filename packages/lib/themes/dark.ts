import { Theme, ThemeAppearance } from './type';
import lightTheme from './light';

// This is the default dark theme in Joplin
const theme: Theme = {
	...lightTheme,

	appearance: ThemeAppearance.Dark,

	// Color scheme "1" is the basic one, like used to display the note
	// content. It's light text on a deep green-black surface.
	backgroundColor: '#0E1411',
	backgroundColorTransparent: 'rgba(14, 20, 17, 0.94)',
	oddBackgroundColor: '#121A15',
	color: '#E9EFEA',
	colorError: '#F08C81',
	colorCorrect: '#8ED8B4',
	colorWarn: '#E3B768',
	colorWarnUrl: '#86D5B7',
	colorFaded: '#98A69C', // For less important text
	dividerColor: '#2A352E',
	selectedColor: '#1C3A2F',
	urlColor: '#86D5B7',
	colorErrorSelected: '#F3A398',
	shadowColor: 'rgba(0, 0, 0, 0.32)',

	// Color scheme "2" is used for the sidebar: light text over
	// deep green-black.
	backgroundColor2: '#111814',
	color2: '#E9EFEA',
	selectedColor2: '#1B3B2F',
	colorError2: '#F08C81',
	colorPublished2: '#86D5B7',
	colorWarn2: '#E3B768',
	colorWarn3: '#E3B768',
	backgroundColorTransparent2: 'rgba(0, 0, 0, 0.32)',
	colorBright2: '#E9EFEA',

	// Color scheme "3" is used for the config screens for example/
	// It's dark text over gray background.
	backgroundColor3: '#151D18',
	backgroundColorHover3: '#1F2A23',
	color3: '#B0BDB4',

	// Color scheme "4" is used for secondary-style buttons.
	backgroundColor4: '#1A211C',
	color4: '#86D5B7',
	backgroundColor4Dimmed: '#1F3A2F',

	raisedBackgroundColor: '#1C241F',
	raisedColor: '#E9EFEA',
	searchMarkerBackgroundColor: '#5B4A16',
	searchMarkerColor: '#F7EBC2',

	warningBackgroundColor: '#3B2F12',
	destructiveColor: '#F08C81',

	tableBackgroundColor: '#121A15',
	codeBackgroundColor: '#131B16',
	codeBorderColor: '#2A352E',
	codeColor: '#E9EFEA',

	codeMirrorTheme: 'material-darker',
	codeThemeCss: 'atom-one-dark-reasonable.css',

	headerBackgroundColor: '#111814',
	textSelectionColor: '#2A5A48',
	highlightedColor: '#86D5B7',
};

export default theme;
