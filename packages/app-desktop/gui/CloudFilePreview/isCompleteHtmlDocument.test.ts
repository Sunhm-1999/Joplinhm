import isCompleteHtmlDocument from './isCompleteHtmlDocument';

describe('isCompleteHtmlDocument', () => {
	test('detects complete HTML documents', () => {
		expect(isCompleteHtmlDocument('<!DOCTYPE html><html><body><p>Hello</p></body></html>')).toBe(true);
		expect(isCompleteHtmlDocument('<html lang="en"><body></body></html>')).toBe(true);
	});

	test('leaves fragments and Markdown to the shared renderer', () => {
		expect(isCompleteHtmlDocument('<p>Hello</p>')).toBe(false);
		expect(isCompleteHtmlDocument('# Title\n\nSome text')).toBe(false);
	});
});
