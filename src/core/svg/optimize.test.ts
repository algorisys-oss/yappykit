import { describe, it, expect } from 'vitest';
import { optimizeSvg, minifyPath, shortenColour, decimalsFor } from './optimize';

const opt = (src: string, precision: number | null = null) => optimizeSvg(src, { precision }).output;

describe('optimizeSvg: removals', () => {
  it('drops comments, the XML declaration and a plain doctype, but keeps a legal comment', () => {
    const out = opt('<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "x.dtd">\n<!-- by hand --><svg><!--! MIT licence --><rect/></svg>');
    expect(out).toBe('<svg><!--! MIT licence --><rect/></svg>');
  });

  it('keeps a doctype that defines entities, since the file uses them', () => {
    const out = opt('<!DOCTYPE svg [<!ENTITY c "#f00">]><svg><rect fill="&c;"/></svg>');
    expect(out).toBe('<!DOCTYPE svg [<!ENTITY c "#f00">]><svg><rect fill="&c;"/></svg>');
  });

  it('drops metadata and editor namespaces, keeping the title for screen readers', () => {
    const src =
      '<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" xmlns:sodipodi="http://sodipodi.sourceforge.net/DTD/sodipodi-0.dtd" inkscape:version="1.3">' +
      '<title>Logo</title><metadata><x/></metadata><sodipodi:namedview id="nv"/><rect inkscape:label="bg" width="1"/></svg>';
    expect(opt(src)).toBe('<svg xmlns="http://www.w3.org/2000/svg"><title>Logo</title><rect width="1"/></svg>');
  });

  it('drops an unused namespace declaration and keeps a used one', () => {
    expect(opt('<svg xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:a="u"><use xlink:href="#r"/><rect id="r"/></svg>')).toBe(
      '<svg xmlns:xlink="http://www.w3.org/1999/xlink"><use xlink:href="#r"/><rect id="r"/></svg>',
    );
  });

  it('collapses whitespace between tags but never inside text', () => {
    expect(opt('<svg>\n  <g>\n    <rect/>\n  </g>\n  <text> a  <tspan> b </tspan></text>\n</svg>')).toBe(
      '<svg><g><rect/></g><text> a  <tspan> b </tspan></text></svg>',
    );
  });

  it('removes empty groups, nested ones included, and an empty defs', () => {
    expect(opt('<svg><g><g> </g></g><defs></defs><g id="keep"><rect/></g></svg>')).toBe('<svg><g id="keep"><rect/></g></svg>');
  });

  it('removes unused definitions, following one def that references another', () => {
    const src =
      '<svg xmlns:xlink="http://www.w3.org/1999/xlink"><defs><linearGradient id="base"><stop/></linearGradient>' +
      '<linearGradient id="used" xlink:href="#base"/><linearGradient id="unused2" xlink:href="#lonely"/>' +
      '<radialGradient id="lonely"/><style>.a{}</style></defs><rect fill="url(#used)"/></svg>';
    expect(opt(src)).toBe(
      '<svg xmlns:xlink="http://www.w3.org/1999/xlink"><defs><linearGradient id="base"><stop/></linearGradient>' +
        '<linearGradient id="used" xlink:href="#base"/><style>.a{}</style></defs><rect fill="url(#used)"/></svg>',
    );
  });

  it('keeps every definition when the file has a script, which could look ids up itself', () => {
    const src = '<svg><defs><g id="x"/></defs><script>1</script></svg>';
    expect(opt(src)).toContain('id="x"');
  });

  it('keeps a definition referenced from CSS or an animation', () => {
    expect(opt('<svg><defs><g id="a"><rect/></g></defs><style>#a{fill:red}</style></svg>')).toContain('id="a"');
    expect(opt('<svg><defs><rect id="b"/></defs><animate begin="b.click"/></svg>')).toContain('id="b"');
  });
});

describe('optimizeSvg: rewriting', () => {
  it('shortens colours in paint attributes and styles', () => {
    expect(opt('<svg><rect fill="#FF0000" stroke="rgb(0, 255, 0)" style="stop-color:#AABBCC"/><style>.a{fill:#112233}</style></svg>')).toBe(
      '<svg><rect fill="#f00" stroke="#0f0" style="stop-color:#abc"/><style>.a{fill:#123}</style></svg>',
    );
  });

  it('rounds coordinates to the precision, and leaves them alone when rounding is off', () => {
    const src = '<svg viewBox="0 0 10.123456 10"><rect x="1.23456" y="2" width="3.999999"/><polygon points="1.11111,2.22222 3,4"/></svg>';
    expect(opt(src, 2)).toBe('<svg viewBox="0 0 10.123456 10"><rect x="1.23" y="2" width="4"/><polygon points="1.11,2.22 3,4"/></svg>');
    expect(opt(src, null)).toBe(src);
  });

  it('does not round inside gradients or under a scaling transform, where units are not the drawing’s', () => {
    const src = '<svg><linearGradient x1="0.5"/><g transform="scale(100)"><rect x="0.123"/></g><g transform="translate(1.23456 0)"><rect x="0.123"/></g></svg>';
    expect(opt(src, 1)).toBe(
      '<svg><linearGradient x1="0.5"/><g transform="scale(100)"><rect x="0.123"/></g><g transform="translate(1.2 0)"><rect x=".1"/></g></svg>',
    );
  });

  it('reports what changed and the sizes before and after', () => {
    const r = optimizeSvg('<svg>\n<!-- a --><!-- b --><g/></svg>', { precision: null });
    expect(r.before).toBe(36);
    expect(r.after).toBe('<svg/>'.length);
    expect(r.changes).toContainEqual({ label: 'Comments removed', count: 2 });
    expect(r.changes).toContainEqual({ label: 'Empty groups removed', count: 1 });
  });
});

describe('minifyPath', () => {
  it('rewrites path data compactly, keeping arc flags as flags', () => {
    expect(minifyPath('M 0.123456 1.987654 a 5 5 0 01.123456 2 Z', 2)).toBe('M.12 1.99a5 5 0 0 1 .12 2Z');
  });

  it('keeps exact values when there is no precision', () => {
    expect(minifyPath('M 10.50 -0.250 L 3 , 4', null)).toBe('M10.5-.25L3 4');
  });

  it('gives null for path data it cannot read, so the original stays', () => {
    expect(minifyPath('M 1 2 L 3', 2)).toBeNull();
    expect(minifyPath('M 1 2 X 3 4', 2)).toBeNull();
  });
});

describe('shortenColour', () => {
  it('shortens hex and integer rgb, and leaves anything else', () => {
    expect(shortenColour('#AABBCC')).toBe('#abc');
    expect(shortenColour('#AABBCD')).toBe('#aabbcd');
    expect(shortenColour('rgb(255,0,0)')).toBe('#f00');
    expect(shortenColour('rgb(50%,0,0)')).toBe('rgb(50%,0,0)');
    expect(shortenColour('red')).toBe('red');
  });
});

describe('decimalsFor', () => {
  it('keeps more decimals for a small drawing than for a large one', () => {
    expect(decimalsFor(24, 'invisible')).toBe(3);
    expect(decimalsFor(1000, 'invisible')).toBe(1);
    expect(decimalsFor(24, 'small')).toBe(2);
    expect(decimalsFor(100000, 'small')).toBe(0);
    expect(decimalsFor(null, 'invisible')).toBe(3);
  });
});
