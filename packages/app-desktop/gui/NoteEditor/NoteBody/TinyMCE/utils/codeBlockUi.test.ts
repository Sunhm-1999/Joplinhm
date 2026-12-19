import { decorateCodeBlock, getCodeBlockElements, splitCodeIntoLines } from './codeBlockUi';
import { detectCodeBlockLanguage } from './codeBlockLanguages';

const codeBlockHtml = `<div class="joplin-editable">
	<pre class="joplin-source" hidden data-joplin-language="javascript" data-joplin-source-open="\`\`\`javascript\n" data-joplin-source-close="\n\`\`\`">function foo() {\n  return 1;\n}</pre>
	<pre class="hljs"><code><span class="hljs-keyword">function</span> foo() {\n  <span class="hljs-keyword">return</span> 1;\n}</code></pre>
</div>`;

describe('codeBlockUi', () => {
	test.each([
		['javascript', 'function foo() {\n  return 1;\n}'],
		['python', 'def hello(name):\n    print(f"Hello {name}")\n\nhello("world")'],
		['json', '{\n  "name": "joplin",\n  "version": 3\n}'],
		['bash', '#!/bin/bash\necho "hi"'],
		['xml', '<div class="a">hi</div>'],
	])('detects %s code from pasted text', (expected, code) => {
		expect(detectCodeBlockLanguage(code)).toBe(expected);
	});

	test('does not guess a language for plain text', () => {
		expect(detectCodeBlockLanguage('hello world this is just some text')).toBe('');
		expect(detectCodeBlockLanguage('   ')).toBe('');
	});

	test('splits highlighted code into numbered display lines', () => {
		document.body.innerHTML = codeBlockHtml;

		const editable = document.querySelector('.joplin-editable');
		expect(decorateCodeBlock(editable)).toBe(true);

		const lines = editable.querySelectorAll('.joplin-code-block-line');
		expect(lines).toHaveLength(3);
		expect(Array.from(lines).map(line => line.textContent)).toEqual(['function foo() {', '  return 1;', '}']);
		expect(lines[0].querySelector('.hljs-keyword')?.textContent).toBe('function');
		expect(lines[1].querySelector('.hljs-keyword')?.textContent).toBe('return');

		expect(editable.querySelectorAll('.joplin-code-block-toolbar')).toHaveLength(1);
		expect((editable.querySelector('.joplin-code-block-language') as HTMLSelectElement).value).toBe('javascript');
		expect(editable.querySelector('.joplin-code-block-title')?.textContent).toBe('代码块');

		// Decorating again must not add a second toolbar or split the lines again.
		decorateCodeBlock(editable);
		expect(editable.querySelectorAll('.joplin-code-block-toolbar')).toHaveLength(1);
		expect(editable.querySelectorAll('.joplin-code-block-line')).toHaveLength(3);
	});

	test('keeps syntax spans balanced when they cross a line break', () => {
		document.body.innerHTML = '<pre class="hljs"><code><span class="hljs-string">"line one\nline two"</span>\nnext</code></pre>';

		const code = document.querySelector('code');
		splitCodeIntoLines(code);

		const lines = code.querySelectorAll('.joplin-code-block-line');
		expect(lines).toHaveLength(3);
		expect(lines[0].textContent).toBe('"line one');
		expect(lines[0].querySelector('.hljs-string')?.textContent).toBe('"line one');
		expect(lines[1].textContent).toBe('line two"');
		expect(lines[1].querySelector('.hljs-string')?.textContent).toBe('line two"');
		expect(lines[2].textContent).toBe('next');
	});

	test('leaves non-code editable blocks alone', () => {
		document.body.innerHTML = '<div class="joplin-editable"><span class="joplin-source">$x$</span><span class="katex">x</span></div>';

		const editable = document.querySelector('.joplin-editable');
		expect(getCodeBlockElements(editable)).toBeNull();
		expect(decorateCodeBlock(editable)).toBe(false);
	});
});
