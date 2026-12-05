import { describe, expect, it } from 'vitest';
import { tokenize, LANGUAGES, type Token } from './tokenize';

const kinds = (lines: Token[][]) => lines.map((l) => l.filter((t) => t.kind !== 'plain').map((t) => `${t.kind}:${t.text}`));

describe('tokenize', () => {
  it('colours JavaScript keywords, strings, numbers, calls and comments', () => {
    expect(kinds(tokenize("const n = add(1, 'two'); // sum", 'javascript'))).toEqual([
      ['keyword:const', 'function:add', 'number:1', "string:'two'", 'comment:// sum'],
    ]);
  });

  it('splits a block comment and a template string across their lines', () => {
    const lines = tokenize('/* a\nb */ x = `p\nq`', 'typescript');
    expect(lines).toHaveLength(3);
    expect(lines[0]).toEqual([{ text: '/* a', kind: 'comment' }]);
    expect(lines[1]![0]).toEqual({ text: 'b */', kind: 'comment' });
    expect(lines[2]![0]).toEqual({ text: 'q`', kind: 'string' });
  });

  it('keeps every character, so the lines rebuild the code exactly', () => {
    const code = 'def f(x):\n    return x * 2  # double\n\nprint(f(21))';
    expect(tokenize(code, 'python').map((l) => l.map((t) => t.text).join('')).join('\n')).toBe(code);
  });

  it('knows Python comments and triple-quoted strings', () => {
    expect(kinds(tokenize('"""doc"""  # note', 'python'))).toEqual([['string:"""doc"""', 'comment:# note']]);
  });

  it('marks JSON keys apart from values', () => {
    expect(kinds(tokenize('{"a": "b", "n": 2, "t": true}', 'json'))).toEqual([
      ['property:"a"', 'string:"b"', 'property:"n"', 'number:2', 'property:"t"', 'keyword:true'],
    ]);
  });

  it('reads SQL keywords in any case', () => {
    expect(kinds(tokenize("select id FROM users -- all", 'sql'))).toEqual([['keyword:select', 'keyword:FROM', 'comment:-- all']]);
  });

  it('marks HTML tags and attributes', () => {
    expect(kinds(tokenize('<a href="/x">Hi</a>', 'html'))).toEqual([['tag:<a', 'property:href', 'string:"/x"', 'tag:</a']]);
  });

  it('marks CSS properties and at-rules', () => {
    expect(kinds(tokenize('@media print { a { color: #fff; } }', 'css'))).toEqual([['keyword:@media', 'property:color', 'number:#fff']]);
  });

  it('leaves plain text plain', () => {
    expect(tokenize('if x', 'plain')).toEqual([[{ text: 'if x', kind: 'plain' }]]);
  });

  it('offers a list of languages that all tokenize', () => {
    for (const l of LANGUAGES) expect(tokenize('x = 1', l.id).length).toBe(1);
  });
});
