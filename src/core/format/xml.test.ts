import { describe, it, expect } from 'vitest';
import { formatXml, minifyXml, validateXml, locateParserError } from './xml';

describe('formatXml', () => {
  it('indents elements, keeps text-only elements on one line and keeps the prolog', () => {
    const xml = '<?xml version="1.0"?><!-- books --><library><book id="1"><title>Dune</title><tags><tag/><tag>sf</tag></tags></book></library>';
    expect(formatXml(xml)).toBe(
      [
        '<?xml version="1.0"?>',
        '<!-- books -->',
        '<library>',
        '  <book id="1">',
        '    <title>Dune</title>',
        '    <tags>',
        '      <tag/>',
        '      <tag>sf</tag>',
        '    </tags>',
        '  </book>',
        '</library>',
      ].join('\n'),
    );
  });

  it('re-indents already indented XML the same way', () => {
    const messy = '<a>\n        <b>x</b>\n   <c>\n<d/>\n </c>\n</a>\n';
    expect(formatXml(messy, { indent: '\t' })).toBe('<a>\n\t<b>x</b>\n\t<c>\n\t\t<d/>\n\t</c>\n</a>');
  });

  it('never changes text: mixed content and xml:space="preserve" are written as they came', () => {
    expect(formatXml('<p><para>Hello <b>you</b> there</para></p>')).toBe('<p>\n  <para>Hello <b>you</b> there</para>\n</p>');
    expect(formatXml('<r><code xml:space="preserve">  a\n    b</code></r>')).toBe(
      '<r>\n  <code xml:space="preserve">  a\n    b</code>\n</r>',
    );
    expect(formatXml('<r><t>  spaced  </t></r>')).toBe('<r>\n  <t>  spaced  </t>\n</r>');
  });

  it('keeps CDATA and tidies the space between attributes', () => {
    expect(formatXml('<r   a = "1"\n  b=\'x  y\' ><s><![CDATA[<raw> & stuff]]></s></r>')).toBe(
      '<r a="1" b=\'x  y\'>\n  <s><![CDATA[<raw> & stuff]]></s>\n</r>',
    );
  });
});

describe('minifyXml', () => {
  it('drops the whitespace between tags and keeps text', () => {
    expect(minifyXml('<a>\n  <b> x </b>\n  <!-- c -->\n  <d/>\n</a>')).toBe('<a><b> x </b><!-- c --><d/></a>');
  });
});

describe('locateParserError', () => {
  it('reads the line and column out of each browser’s message', () => {
    expect(
      locateParserError(
        'This page contains the following errors:error on line 2 at column 8: Opening and ending tag mismatch: b line 2 and c\nBelow is a rendering of the page up to the first error.',
      ),
    ).toEqual({ line: 2, column: 8, message: 'Opening and ending tag mismatch: b line 2 and c' });
    expect(
      locateParserError('XML Parsing Error: mismatched tag. Expected: </b>.\nLocation: https://x/\nLine Number 2, Column 7:\n <b></c>\n------^'),
    ).toEqual({ line: 2, column: 7, message: 'mismatched tag. Expected: </b>.' });
    expect(locateParserError('2:8: unexpected close tag.')).toEqual({ line: 2, column: 8, message: 'unexpected close tag.' });
    expect(locateParserError('something else')).toEqual({ line: null, column: null, message: 'something else' });
  });
});

describe('validateXml', () => {
  it('accepts well-formed XML and says what the root is', () => {
    expect(validateXml('<?xml version="1.0"?>\n<a><b/><b/></a>')).toEqual({ ok: true, root: 'a', elements: 3 });
  });

  it('reports where the browser’s parser stopped, with the line it stopped on', () => {
    const r = validateXml('<a>\n <b></c>\n</a>');
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.line).toBe(2);
    expect(r.column).toBeGreaterThan(0);
    expect(r.excerpt).toBe(' <b></c>');
  });

  it('rejects an empty document', () => {
    expect(validateXml('   ').ok).toBe(false);
  });
});
