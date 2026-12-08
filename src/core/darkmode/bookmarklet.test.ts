import { describe, it, expect, afterEach, vi } from 'vitest';
import { DARK_LEVELS, darkCss, bookmarklet, mediaFilter, pageFilter } from './bookmarklet';

/**
 * A small model of the CSS filter functions on one grey channel value, applied
 * left to right with the clamp to [0, 1] that every filter function ends with.
 * hue-rotate leaves greys alone, so it is the identity here.
 */
function run(filter: string, v: number): number {
  for (const [, fn, arg] of filter.matchAll(/([a-z-]+)\(([^)]*)\)/g)) {
    const n = parseFloat(arg!);
    if (fn === 'invert') v = n + v * (1 - 2 * n);
    else if (fn === 'contrast') v = (v - 0.5) * n + 0.5;
    else if (fn === 'brightness') v = v * n;
    else if (fn === 'sepia' || fn === 'hue-rotate') continue;
    else throw new Error(`unmodelled filter ${fn}`);
    v = Math.min(1, Math.max(0, v));
  }
  return v;
}

describe('pageFilter', () => {
  it('turns white into a dark background and black into light text', () => {
    for (const level of DARK_LEVELS) {
      const f = pageFilter(level.value);
      expect(run(f, 1), level.value).toBeLessThan(0.2);
      expect(run(f, 0), level.value).toBeGreaterThan(0.75);
    }
  });

  it('goes darker from Dim to Dark to Night', () => {
    const bg = DARK_LEVELS.map((l) => run(pageFilter(l.value), 1));
    expect(bg[0]!).toBeGreaterThan(bg[1]!);
    expect(bg[1]!).toBeGreaterThan(bg[2]!);
  });
});

describe('mediaFilter', () => {
  it('undoes the page filter, so a picture keeps its own tones', () => {
    for (const level of ['dim', 'dark'] as const) {
      // A picture's pixels go through its own filter first, then the page's.
      for (const v of [0.2, 0.35, 0.5, 0.65, 0.8]) {
        const seen = run(pageFilter(level), run(mediaFilter(level), v));
        expect(seen, `${level} at ${v}`).toBeCloseTo(v, 3);
      }
    }
  });

  it('leaves Night pictures dimmed, as the whole screen is', () => {
    const seen = run(pageFilter('night'), run(mediaFilter('night'), 0.5));
    expect(seen).toBeCloseTo(0.5 * 0.85, 6);
  });
});

describe('darkCss', () => {
  it('filters the root element and the pictures inside it', () => {
    const css = darkCss('dark', true);
    expect(css).toContain(`html{filter:${pageFilter('dark')}!important}`);
    expect(css).toContain(`{filter:${mediaFilter('dark')}!important}`);
    expect(css).toMatch(/img,video,canvas/);
  });

  it('drops the picture rule when pictures should go dark too', () => {
    expect(darkCss('dark', false)).toBe(`html{filter:${pageFilter('dark')}!important}`);
  });
});

describe('bookmarklet', () => {
  class FakeSheet {
    text = '';
    replaceSync(t: string) {
      this.text = t;
    }
  }

  const CLEAR = 'rgba(0, 0, 0, 0)';

  /** A document whose root and body have these computed background colours. */
  function page(html = 'rgb(255, 255, 255)', body = CLEAR, sheets: FakeSheet[] = []) {
    const documentElement = { bg: html };
    const bodyEl = { bg: body };
    vi.stubGlobal('CSSStyleSheet', FakeSheet);
    vi.stubGlobal('getComputedStyle', (e: { bg: string }) => ({ backgroundColor: e.bg }));
    return { adoptedStyleSheets: sheets, documentElement, body: bodyEl };
  }

  afterEach(() => vi.unstubAllGlobals());

  function click(href: string, doc: { adoptedStyleSheets: FakeSheet[] }) {
    expect(href.startsWith('javascript:')).toBe(true);
    const code = decodeURIComponent(href.slice('javascript:'.length));
    new Function('document', code)(doc);
  }

  it('adds the dark style on the first click and removes it on the second', () => {
    const own = new FakeSheet();
    const doc = page(undefined, undefined, [own]);
    const href = bookmarklet('dim', true);

    click(href, doc);
    expect(doc.adoptedStyleSheets).toHaveLength(2);
    expect(doc.adoptedStyleSheets[0]).toBe(own);
    expect(doc.adoptedStyleSheets[1]!.text).toBe(darkCss('dim', true));

    click(href, doc);
    expect(doc.adoptedStyleSheets).toEqual([own]);
  });

  it('turns dark mode off whichever level was clicked to turn it on', () => {
    const doc = page();
    click(bookmarklet('dim', true), doc);
    click(bookmarklet('night', false), doc);
    expect(doc.adoptedStyleSheets).toEqual([]);
  });

  // The browser's default white behind a page with no background is not
  // filtered, so it has to become a real background on the root to go dark.
  it('gives a page with no background a white one to invert', () => {
    const doc = page(CLEAR, CLEAR);
    click(bookmarklet('dark', true), doc);
    expect(doc.adoptedStyleSheets[0]!.text).toBe(`${darkCss('dark', true)}html{background-color:#fff}`);
  });

  it('moves the body colour onto the root when only the body has one', () => {
    const doc = page(CLEAR, 'rgb(238, 238, 238)');
    click(bookmarklet('dark', true), doc);
    expect(doc.adoptedStyleSheets[0]!.text).toBe(`${darkCss('dark', true)}html{background-color:rgb(238, 238, 238)}`);
  });

  it('is a single line a bookmarks bar will keep', () => {
    const href = bookmarklet('night', true);
    expect(href).not.toMatch(/\s/);
    expect(href.length).toBeLessThan(2000);
  });
});
