import { describe, it, expect } from 'vitest';
import { inspectSvg, normalizeColour, utf8Length } from './inspect';

const PNG_B64 = 'iVBORw0KGgo='; // 8 bytes of PNG signature

const SAMPLE = `<?xml version="1.0"?>
<!-- made by hand -->
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="120" height="60" viewBox="0 0 240 120" onload="alert(1)">
  <title>Badge</title>
  <metadata><rdf:RDF xmlns:rdf="x"/></metadata>
  <style>.a { fill: #FF0000; font-family: "Fira Sans", sans-serif } @import url(https://example.com/x.css);</style>
  <defs><linearGradient id="g"><stop offset="0" stop-color="#abc"/><stop offset="1" stop-color="rgb(0, 0, 255)"/></linearGradient></defs>
  <rect id="bg" class="a" width="240" height="120" fill="url(#g)" stroke="#AABBCC"/>
  <path d="M0 0L10 10" fill="red" stroke="none"/>
  <text font-family="Georgia, serif" fill="currentColor">Hi</text>
  <image href="data:image/png;base64,${PNG_B64}" width="1" height="1"/>
  <image xlink:href="https://example.com/pic.jpg" width="1" height="1"/>
  <script>alert(2)</script>
  <foreignObject><div/></foreignObject>
</svg>`;

describe('inspectSvg', () => {
  const r = inspectSvg(SAMPLE);

  it('reads the root size, viewBox and title', () => {
    expect(r.width).toBe('120');
    expect(r.height).toBe('60');
    expect(r.viewBox).toBe('0 0 240 120');
    expect(r.size).toEqual({ width: 120, height: 60 });
    expect(r.title).toBe('Badge');
  });

  it('counts elements by name, most common first', () => {
    expect(r.counts[0]).toEqual({ name: 'image', count: 2 });
    expect(r.counts.find((c) => c.name === 'stop')).toEqual({ name: 'stop', count: 2 });
    expect(r.elements).toBe(r.counts.reduce((n, c) => n + c.count, 0));
  });

  it('lists ids in document order', () => {
    expect(r.ids).toEqual(['g', 'bg']);
  });

  it('collects colours from attributes and styles, normalised', () => {
    const values = r.colours.map((c) => c.value);
    expect(values).toContain('#ff0000');
    expect(values).toContain('#aabbcc');
    expect(values).toContain('red');
    expect(values).toContain('rgb(0, 0, 255)');
    expect(r.colours.find((c) => c.value === '#aabbcc')!.count).toBe(2);
    expect(values).not.toContain('none');
    expect(values).not.toContain('currentcolor');
  });

  it('lists the fonts referenced', () => {
    expect(r.fonts).toEqual(['Fira Sans', 'sans-serif', 'Georgia', 'serif']);
  });

  it('measures embedded images and names external ones', () => {
    expect(r.images).toEqual([
      { embedded: true, mime: 'image/png', bytes: 8, href: 'data:image/png;base64,…' },
      { embedded: false, mime: null, bytes: 0, href: 'https://example.com/pic.jpg' },
    ]);
  });

  it('flags scripts, event handlers, foreignObject and external references', () => {
    const kinds = r.risks.map((x) => `${x.kind}:${x.detail}`);
    expect(kinds).toContain('script:<script> element');
    expect(kinds).toContain('handler:onload on <svg>');
    expect(kinds).toContain('foreignObject:<foreignObject> holds HTML');
    expect(kinds).toContain('external:https://example.com/pic.jpg');
    expect(kinds).toContain('external:https://example.com/x.css');
  });

  it('splits the file size into parts that add up to the whole', () => {
    expect(r.bytes).toBe(utf8Length(SAMPLE));
    const sum = r.breakdown.reduce((n, b) => n + b.bytes, 0);
    expect(sum).toBe(r.bytes);
    const part = (label: string) => r.breakdown.find((b) => b.label === label)?.bytes ?? 0;
    expect(part('Comments')).toBe('<!-- made by hand -->'.length);
    expect(part('Path data')).toBe('M0 0L10 10'.length);
    expect(part('Embedded images')).toBe(`data:image/png;base64,${PNG_B64}`.length);
    expect(part('Metadata and editor data')).toBe('<metadata><rdf:RDF xmlns:rdf="x"/></metadata>'.length);
  });

  it('throws on a file that is not SVG', () => {
    expect(() => inspectSvg('<html></html>')).toThrow(/not an SVG/);
  });
});

describe('normalizeColour', () => {
  it('lowercases and expands short hex, and drops paint that is not a colour', () => {
    expect(normalizeColour('#ABC')).toBe('#aabbcc');
    expect(normalizeColour(' Red ')).toBe('red');
    expect(normalizeColour('none')).toBeNull();
    expect(normalizeColour('url(#g)')).toBeNull();
    expect(normalizeColour('url(http://x)')).toBeNull();
    expect(normalizeColour('inherit')).toBeNull();
  });
});
