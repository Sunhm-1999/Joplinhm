import { Theme, ThemeAppearance } from './type';

// This is the default theme in Joplin
const theme: Theme = {
	appearance: ThemeAppearance.Light,

	// Color scheme "1" is the basic one, like used to display the note
	// content. It's basically dark gray text on white background
	backgroundColor: '#ffffff',
	backgroundColorTransparent: 'rgba(255,255,255,0.94)',
	oddBackgroundColor: '#F7F8FA',
	color: '#1F2329', // For regular text
	colorError: '#D93025',
	colorCorrect: '#188038', // Opposite of colorError
	colorWarn: '#B45309',
	colorWarnUrl: '#1D4ED8',
	colorFaded: '#667085', // For less important text
	dividerColor: '#E4E7EC',
	selectedColor: '#E7EFFE',
	urlColor: '#2563EB',
	colorErrorSelected: '#B42318',
	shadowColor: 'rgba(16, 24, 40, 0.12)',

	// Color scheme "2" is used for the sidebar.
	backgroundColor2: '#F6F7F9',
	color2: '#1F2329',
	selectedColor2: '#D9E6FF',
	colorError2: '#C5221F',
	colorPublished2: '#1D4ED8',
	colorWarn2: '#B45309',
	colorWarn3: '#B45309',
	backgroundColorTransparent2: 'rgba(15, 23, 42, 0.32)',

	// Color scheme "3" is used for the config screens for example/
	// It's dark text over gray background.
	backgroundColor3: '#F8F9FB',
	backgroundColorHover3: '#EEF2F7',
	color3: '#667085',

	// Color scheme "4" is used for secondary-style buttons. It makes a white
	// button with blue text.
	backgroundColor4: '#ffffff',
	color4: '#2563EB',
	backgroundColor4Dimmed: '#E7EFFE',

	raisedBackgroundColor: '#EEF1F5',
	raisedColor: '#1F2329',
	searchMarkerBackgroundColor: '#FDE68A',
	searchMarkerColor: '#111827',

	warningBackgroundColor: '#FEF3C7',
	destructiveColor: '#D93025',

	tableBackgroundColor: '#FAFAFB',
	codeBackgroundColor: '#F6F8FA',
	codeBorderColor: '#E4E7EC',
	codeColor: '#1F2329',

	blockQuoteOpacity: 0.7,

	codeMirrorTheme: 'default',
	codeThemeCss: 'atom-one-light.css',

	headerBackgroundColor: '#FFFFFF',
	textSelectionColor: '#BBD7FF',
	colorBright2: '#1F2329',
	highlightedColor: '#2563EB',
};

export default theme;
