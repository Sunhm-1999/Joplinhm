import MarkdownIt from 'markdown-it';
import type { ThemeStyle } from '@joplin/lib/theme';

export type CloudFilePreviewTheme = Pick<ThemeStyle, 'backgroundColor'|'color'|'codeBackgroundColor'|'codeBorderColor'|'codeColor'|'dividerColor'|'urlColor'>;

const markdown = new MarkdownIt({
	html: true,
	linkify: true,
});

const htmlEscapes: Record<string, string> = {
	'&': '&amp;',
	'<': '&lt;',
	'>': '&gt;',
};

const escapeHtml = (text: string) => text.replace(/[&<>]/g, character => htmlEscapes[character]);

const extensionOf = (fileName: string) => {
	const match = /\.([^.]+)$/.exec(fileName);
	return match ? match[1].toLowerCase() : '';
};

const isCompleteHtmlDocument = (content: string) => {
	return /^\s*<!doctype html/i.test(content) || /^\s*<html[\s>]/i.test(content);
};

const previewStyles = (theme: CloudFilePreviewTheme) => `
	html, body {
		margin: 0;
		padding: 0;
	}
	body {
		background-color: ${theme.backgroundColor};
		color: ${theme.color};
		font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
		font-size: 15px;
		line-height: 1.65;
	}
	.preview-content {
		box-sizing: border-box;
		width: 100%;
		max-width: 960px;
		margin: 0 auto;
		padding: 28px 36px 48px;
		overflow-wrap: break-word;
	}
	.preview-content h1, .preview-content h2, .preview-content h3,
	.preview-content h4, .preview-content h5, .preview-content h6 {
		margin: 1.2em 0 0.6em;
		line-height: 1.25;
	}
	.preview-content h1 { font-size: 1.8em; }
	.preview-content h2 { font-size: 1.45em; }
	.preview-content h3 { font-size: 1.2em; }
	.preview-content p { margin: 0.75em 0; }
	.preview-content a { color: ${theme.urlColor}; }
	.preview-content code {
		font-family: SFMono-Regular, Menlo, monospace;
		font-size: 0.92em;
		background-color: ${theme.codeBackgroundColor};
		border-radius: 3px;
		padding: 0.1em 0.3em;
	}
	.preview-content pre {
		background-color: ${theme.codeBackgroundColor};
		color: ${theme.codeColor};
		border: 1px solid ${theme.codeBorderColor};
		border-radius: 4px;
		padding: 12px 14px;
		overflow: auto;
	}
	.preview-content pre code {
		background-color: transparent;
		padding: 0;
	}
	.preview-content blockquote {
		margin: 1em 0;
		padding-left: 1em;
		border-left: 3px solid ${theme.codeBorderColor};
	}
	.preview-content table {
		border-collapse: collapse;
		margin: 1em 0;
	}
	.preview-content th, .preview-content td {
		border: 1px solid ${theme.dividerColor};
		padding: 6px 10px;
	}
	.preview-content img { max-width: 100%; }
	.preview-content hr {
		border: 0;
		border-top: 1px solid ${theme.dividerColor};
		margin: 1.5em 0;
	}
	.preview-content pre.preview-text {
		background-color: transparent;
		border: 0;
		padding: 0;
		white-space: pre-wrap;
	}
`;

export const buildCloudFilePreviewDocument = (fileName: string, content: string, theme: CloudFilePreviewTheme) => {
	const extension = extensionOf(fileName);
	const isHtml = extension === 'html' || extension === 'htm';

	if (isHtml && isCompleteHtmlDocument(content)) return content;

	let body: string;
	if (extension === 'md' || extension === 'markdown') {
		body = markdown.render(content);
	} else if (isHtml) {
		body = content;
	} else {
		body = `<pre class="preview-text">${escapeHtml(content)}</pre>`;
	}

	return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<base target="_blank">
<style>${previewStyles(theme)}</style>
</head>
<body>
<div class="preview-content">${body}</div>
</body>
</html>`;
};
