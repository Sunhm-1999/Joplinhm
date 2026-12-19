import hljs from '@joplin/renderer/highlight';

// Ordered by popularity so that a tie in relevance favours the more common language.
const detectionLanguages = [
	'javascript', 'typescript', 'python', 'java', 'c', 'cpp', 'csharp', 'go',
	'rust', 'ruby', 'php', 'bash', 'json', 'yaml', 'xml', 'css', 'sql',
	'markdown', 'kotlin', 'swift', 'scala', 'powershell', 'ini', 'diff',
	'dockerfile', 'dart', 'r', 'lua', 'perl', 'objectivec',
];

export interface CodeBlockLanguageOption {
	value: string;
	label: string;
}

let languageOptions: CodeBlockLanguageOption[]|null = null;

export const getCodeBlockLanguageOptions = () => {
	if (!languageOptions) {
		languageOptions = hljs.listLanguages().map(language => ({
			value: language,
			label: hljs.getLanguage(language)?.name || language,
		})).sort((a, b) => a.label.localeCompare(b.label));
	}
	return languageOptions;
};

export const getCodeBlockLanguageLabel = (language: string) => {
	if (!language) return '';
	return hljs.getLanguage(language)?.name || language;
};

export const detectCodeBlockLanguage = (code: string) => {
	const text = code.trim();
	if (text.length < 2) return '';
	if (!/[{}()[\];=<>:.,\\/'"#$]/.test(text)) return '';

	try {
		// Limit the input so that pasting a large file doesn't block the UI.
		const result = hljs.highlightAuto(text.substring(0, 20000), detectionLanguages);
		return result.language || '';
	} catch (error) {
		return '';
	}
};
