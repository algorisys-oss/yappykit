import { describe, it, expect } from 'vitest';
import { encodeHtmlEntities, decodeHtmlEntities, NAMED_ENTITIES } from './html-entities';
import { DecodeError } from './decode-error';

describe('HTML entities', () => {
  it('escapes the five characters HTML treats as markup', () => {
    expect(encodeHtmlEntities(`<a href="x">Tom & Jerry's</a>`)).toBe(
      '&lt;a href=&quot;x&quot;&gt;Tom &amp; Jerry&#39;s&lt;/a&gt;',
    );
  });

  it('leaves other text alone unless asked', () => {
    expect(encodeHtmlEntities('café 😀')).toBe('café 😀');
  });

  it('can also escape every non-ASCII character, by name where one exists', () => {
    expect(encodeHtmlEntities('café © 😀', { nonAscii: true })).toBe('caf&eacute; &copy; &#128512;');
  });

  it('decodes named, decimal and hex references', () => {
    expect(decodeHtmlEntities('caf&eacute; &copy; &#128512; &#x1F600; &amp;lt;')).toBe('café © 😀 😀 &lt;');
  });

  it('accepts a numeric reference without its semicolon, as browsers do', () => {
    expect(decodeHtmlEntities('Jerry&#39s')).toBe("Jerry's");
  });

  it('leaves an unknown name and a bare ampersand as they are', () => {
    expect(decodeHtmlEntities('&bogus; and & alone')).toBe('&bogus; and & alone');
  });

  it('round-trips text', () => {
    for (const s of ['', '<p>"a" & \'b\'</p>', 'café ½ 😀']) {
      expect(decodeHtmlEntities(encodeHtmlEntities(s, { nonAscii: true }))).toBe(s);
      expect(decodeHtmlEntities(encodeHtmlEntities(s))).toBe(s);
    }
  });

  it('names a numeric reference that is not a character', () => {
    expect(() => decodeHtmlEntities('&#x110000;')).toThrow(DecodeError);
    expect(() => decodeHtmlEntities('a &#x110000; b')).toThrow(
      /This is not valid HTML: "&#x110000;" at position 3/,
    );
    expect(() => decodeHtmlEntities('&#xD800;')).toThrow(/"&#xD800;"/);
  });

  it('agrees with the browser about every name it knows', () => {
    // The browser's own HTML parser is the reference.
    const t = document.createElement('textarea');
    for (const [name, char] of Object.entries(NAMED_ENTITIES)) {
      t.innerHTML = `&${name};`;
      expect(char, name).toBe(t.value);
    }
    expect(Object.keys(NAMED_ENTITIES).length).toBeGreaterThan(250);
  });
});
