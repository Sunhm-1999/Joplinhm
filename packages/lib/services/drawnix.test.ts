import { DrawnixDocument, emptyDrawnixDocument, hasDrawnixFence, newDrawnixBody, parseDrawnix, serializeDrawnix } from './drawnix';

const sampleDocument: DrawnixDocument = {
	type: 'drawnix',
	version: 1,
	source: 'web',
	elements: [{ id: 'element-1', type: 'mind', children: [] }],
	viewport: { zoom: 1, origination: [10, 20] },
	theme: { themeColorMode: 'default' },
};

describe('drawnix', () => {
	test('parses a drawnix fence and preserves surrounding text', () => {
		const before = '# Board\n\nIntro.\n\n';
		const after = '\nOutro.\n';
		const body = `${before}\`\`\`drawnix\n${JSON.stringify(sampleDocument)}\n\`\`\`${after}`;

		const result = parseDrawnix(body);

		expect(result.hasDocument).toBe(true);
		expect(result.document).toEqual(sampleDocument);
		expect(result.prefix).toBe(before);
		expect(result.suffix).toBe(after.replace(/^\n/, ''));
		expect(result.parseError).toBeNull();
	});

	test('detects drawnix fences', () => {
		expect(hasDrawnixFence('plain note')).toBe(false);
		expect(hasDrawnixFence('```drawnix\n{}\n```')).toBe(true);
	});

	test('rejects invalid JSON and invalid documents', () => {
		expect(parseDrawnix('```drawnix\nnot json\n```').parseError).toMatch(/^Invalid JSON: /);
		expect(parseDrawnix('```drawnix\n{"type":"drawnix"}\n```').parseError).toMatch(/valid Drawnix document/);
	});

	test('round-trips and replaces the fence in place', () => {
		const original = `Intro.\n\n\`\`\`drawnix\n${JSON.stringify(emptyDrawnixDocument())}\n\`\`\`\n\nOutro.\n`;
		const updated = serializeDrawnix(original, sampleDocument);
		const parsed = parseDrawnix(updated);

		expect(parsed.document).toEqual(sampleDocument);
		expect(parsed.prefix).toBe('Intro.\n\n');
		expect(updated.endsWith('Outro.\n')).toBe(true);
	});

	test('appends a fence when there is no existing board', () => {
		const updated = serializeDrawnix('Some prose.', sampleDocument);
		expect(updated.startsWith('Some prose.')).toBe(true);
		expect(hasDrawnixFence(updated)).toBe(true);
	});

	test('creates an empty board document', () => {
		const parsed = parseDrawnix(newDrawnixBody());
		expect(parsed.hasDocument).toBe(true);
		expect(parsed.document.elements).toEqual([]);
		expect(parsed.document.viewport.zoom).toBe(1);
	});
});
