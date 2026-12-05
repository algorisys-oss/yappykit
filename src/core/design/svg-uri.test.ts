import { describe, it, expect } from 'vitest';
import { svgDataUri, cssUrl } from './svg-uri';

describe('svgDataUri', () => {
  it('stays readable: double quotes become single, and only the characters a URL cannot hold are escaped', () => {
    expect(svgDataUri('<svg xmlns="http://www.w3.org/2000/svg"><rect fill="#fff"/></svg>')).toBe(
      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'%3E%3Crect fill='%23fff'/%3E%3C/svg%3E",
    );
  });

  it('decodes back to the same drawing', () => {
    const svg = '<svg viewBox="0 0 10 10"><text>50% & more?</text>\n</svg>';
    expect(decodeURIComponent(svgDataUri(svg).slice('data:image/svg+xml,'.length)).replace(/'/g, '"')).toBe(svg);
  });

  it('escapes double quotes instead when the SVG already has single quotes', () => {
    const uri = svgDataUri(`<svg font-family="'A B'"></svg>`);
    expect(uri).toContain('%22');
    expect(decodeURIComponent(uri.slice(19))).toBe(`<svg font-family="'A B'"></svg>`);
  });

  it('wraps it in url() with double quotes, which the single-quoted body cannot close', () => {
    expect(cssUrl('<svg a="b"/>')).toBe(`url("data:image/svg+xml,%3Csvg a='b'/%3E")`);
  });
});
