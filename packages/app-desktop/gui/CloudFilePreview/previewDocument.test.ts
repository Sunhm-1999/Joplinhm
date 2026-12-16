import { buildCloudFilePreviewDocument, CloudFilePreviewTheme } from './previewDocument';

const testTheme: CloudFilePreviewTheme = {
	backgroundColor: '#ffffff',
	color: '#222222',
	codeBackgroundColor: '#f6f8fa',
	codeBorderColor: '#e1e4e8',
	codeColor: '#333333',
	dividerColor: '#dddddd',
	urlColor: '#0366d6',
};

describe('previewDocument', () => {
	test('renders Markdown as HTML', () => {
		const document = buildCloudFilePreviewDocument('note.md', '# Title\n\nSome **bold** text.', testTheme);

		expect(document).toContain('<h1>Title</h1>');
		expect(document).toContain('<strong>bold</strong>');
		expect(document).toContain('<base target="_blank">');
	});

	test('wraps HTML fragments and keeps complete HTML documents', () => {
		const fragment = buildCloudFilePreviewDocument('note.html', '<p>Hello</p>', testTheme);
		expect(fragment).toContain('<div class="preview-content"><p>Hello</p></div>');

		const completeDocument = '<!DOCTYPE html><html><body><p>Hello</p></body></html>';
		expect(buildCloudFilePreviewDocument('note.html', completeDocument, testTheme)).toBe(completeDocument);
	});

	test('escapes plain text', () => {
		const document = buildCloudFilePreviewDocument('note.txt', '<tag> & text', testTheme);

		expect(document).toContain('&lt;tag&gt; &amp; text');
		expect(document).not.toContain('<tag>');
	});
});
