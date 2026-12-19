const fenceTag = 'drawnix';

const fenceRegex = new RegExp(
	`^([\\s\\S]*?)\`\`\`${fenceTag}[ \\t]*\\r?\\n([\\s\\S]*?)\\r?\\n\`\`\`[ \\t]*(?:\\r?\\n|$)([\\s\\S]*)$`,
);

const fenceMarker = `\`\`\`${fenceTag}`;

export interface DrawnixViewport {
	zoom: number;
	origination?: [number, number];
	[key: string]: unknown;
}

export interface DrawnixTheme {
	themeColorMode: string;
	[key: string]: unknown;
}

export interface DrawnixDocument {
	type: 'drawnix';
	version: number;
	source: string;
	elements: unknown[];
	viewport: DrawnixViewport;
	theme?: DrawnixTheme;
	[key: string]: unknown;
}

export interface DrawnixParseResult {
	document: DrawnixDocument;
	prefix: string;
	suffix: string;
	hasDocument: boolean;
	parseError: string | null;
}

const isObject = (value: unknown): value is Record<string, unknown> => {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
};

export const isDrawnixDocument = (value: unknown): value is DrawnixDocument => {
	if (!isObject(value)) return false;
	if (value.type !== 'drawnix' || !Array.isArray(value.elements)) return false;
	if (typeof value.version !== 'number' || typeof value.source !== 'string') return false;
	if (!isObject(value.viewport) || typeof value.viewport.zoom !== 'number') return false;
	return Number.isFinite(value.viewport.zoom);
};

export const emptyDrawnixDocument = (): DrawnixDocument => {
	return {
		type: 'drawnix',
		version: 1,
		source: 'web',
		elements: [],
		viewport: {
			zoom: 1,
			origination: [0, 0],
		},
	};
};

export const hasDrawnixFence = (body: string): boolean => {
	if (!body) return false;
	if (body.indexOf(fenceMarker) === -1) return false;
	return fenceRegex.test(body);
};

export const parseDrawnix = (body: string): DrawnixParseResult => {
	const emptyDocument = emptyDrawnixDocument();
	if (!body) return { document: emptyDocument, prefix: '', suffix: '', hasDocument: false, parseError: null };
	if (body.indexOf(fenceMarker) === -1) return { document: emptyDocument, prefix: body, suffix: '', hasDocument: false, parseError: null };

	const match = body.match(fenceRegex);
	if (!match) return { document: emptyDocument, prefix: body, suffix: '', hasDocument: false, parseError: null };

	const [, prefix, jsonText, suffix] = match;

	let parsed: unknown;
	try {
		parsed = JSON.parse(jsonText);
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error);
		return { document: emptyDocument, prefix, suffix, hasDocument: false, parseError: `Invalid JSON: ${message}` };
	}

	if (!isDrawnixDocument(parsed)) {
		return {
			document: emptyDocument,
			prefix,
			suffix,
			hasDocument: false,
			parseError: 'The fence does not contain a valid Drawnix document.',
		};
	}

	return { document: parsed, prefix, suffix, hasDocument: true, parseError: null };
};

const buildFencedBlock = (document: DrawnixDocument): string => {
	return `\`\`\`${fenceTag}\n${JSON.stringify(document, null, '\t')}\n\`\`\``;
};

export const serializeDrawnix = (body: string, document: DrawnixDocument): string => {
	const block = buildFencedBlock(document);
	const result = parseDrawnix(body);

	if (result.hasDocument || result.prefix !== body) {
		if (result.suffix.length > 0) return `${result.prefix}${block}\n${result.suffix}`;
		return `${result.prefix}${block}`;
	}

	if (!body) return block;
	const separator = body.endsWith('\n') ? '\n' : '\n\n';
	return `${body}${separator}${block}`;
};

export const newDrawnixBody = (): string => {
	return buildFencedBlock(emptyDrawnixDocument());
};
