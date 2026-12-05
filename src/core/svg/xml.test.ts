import { describe, it, expect } from 'vitest';
import { parseXml, serializeXml, decodeEntities, XmlError, getAttr, setAttr, walk, type XElement } from './xml';

describe('parseXml', () => {
  it('reads elements, attributes, text and comments in order', () => {
    const doc = parseXml('<?xml version="1.0"?>\n<!-- hi --><svg a="1" b=\'x"y\'><g><rect/></g>text</svg>');
    expect(doc.root.name).toBe('svg');
    expect(doc.root.attrs).toEqual([
      { name: 'a', value: '1' },
      { name: 'b', value: 'x"y' },
    ]);
    expect(doc.children.map((n) => n.type)).toEqual(['pi', 'text', 'comment', 'element']);
    const g = doc.root.children[0] as XElement;
    expect(g.name).toBe('g');
    expect((g.children[0] as XElement).name).toBe('rect');
    expect(doc.root.children[1]).toEqual({ type: 'text', value: 'text' });
  });

  it('keeps CDATA and a doctype with an internal subset', () => {
    const src = '<!DOCTYPE svg [ <!ENTITY a "x>y"> ]><svg><style><![CDATA[a>b{}]]></style></svg>';
    const doc = parseXml(src);
    expect(doc.children[0]).toEqual({ type: 'doctype', value: 'svg [ <!ENTITY a "x>y"> ]' });
    const style = doc.root.children[0] as XElement;
    expect(style.children[0]).toEqual({ type: 'cdata', value: 'a>b{}' });
  });

  it('round-trips a document byte for byte where nothing needs normalising', () => {
    const src = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><!--c--><path d="M0 0h10"/><text>a &amp; b</text></svg>';
    expect(serializeXml(parseXml(src))).toBe(src);
  });

  it('refuses mismatched and unclosed tags with a line number', () => {
    expect(() => parseXml('<svg>\n<g></svg>')).toThrow(XmlError);
    try {
      parseXml('<svg>\n<g></svg>');
    } catch (e) {
      expect((e as XmlError).line).toBe(2);
    }
    expect(() => parseXml('<svg><g>')).toThrow(/not closed/);
  });

  it('refuses an unquoted attribute, a duplicate attribute and a second root', () => {
    expect(() => parseXml('<svg a=1/>')).toThrow(XmlError);
    expect(() => parseXml('<svg a="1" a="2"/>')).toThrow(/twice/);
    expect(() => parseXml('<svg/><svg/>')).toThrow(XmlError);
    expect(() => parseXml('just text')).toThrow(XmlError);
  });
});

describe('helpers', () => {
  it('decodes the predefined and numeric entities and leaves unknown ones', () => {
    expect(decodeEntities('a &lt;b&gt; &amp; &#65;&#x42; &foo;')).toBe('a <b> & AB &foo;');
  });

  it('gets and sets attributes, and walks every element', () => {
    const doc = parseXml('<svg><g id="a"><rect id="b"/></g></svg>');
    setAttr(doc.root, 'width', '10');
    expect(getAttr(doc.root, 'width')).toBe('10');
    const ids: string[] = [];
    walk(doc.root, (el) => {
      const id = getAttr(el, 'id');
      if (id) ids.push(id);
    });
    expect(ids).toEqual(['a', 'b']);
  });

  it('quotes a value with a double quote in single quotes when serialising', () => {
    const doc = parseXml(`<svg font-family='"A B"'/>`);
    expect(serializeXml(doc)).toBe(`<svg font-family='"A B"'/>`);
  });
});
