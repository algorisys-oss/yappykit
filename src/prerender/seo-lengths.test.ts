import { describe, it, expect } from 'vitest';
import { allPaths } from '../i18n/routes';
import { SHIPPED_LOCALES, messagesFor } from '../i18n/all-messages';
import { metaFor } from '../i18n/meta';
import { metaOptions } from './tool-copy';

/**
 * Search results cut a title at about 600 px and a description at about 920 px.
 * In characters that is roughly 65 and 160 for Latin, Cyrillic and Arabic
 * script, and half that for Japanese, whose characters are about twice as wide.
 * Past the cut, the end of the text is replaced by an ellipsis, so these are
 * kept inside it. A description much shorter than 70 wastes the room.
 */
export const TITLE_MAX = 65;
export const DESCRIPTION_MAX = 160;
export const DESCRIPTION_MIN = 70;

/** Display width in Latin-character units: CJK and full-width forms count double. */
export function width(text: string): number {
  let w = 0;
  for (const ch of text) w += /[ᄀ-ᅟ⺀-꓏가-힣豈-﫿︰-﹏＀-｠￠-￦]/u.test(ch) ? 2 : 1;
  return w;
}

const pages = allPaths(SHIPPED_LOCALES).map(({ key, locale, path }) => ({
  path,
  ...metaFor(key, messagesFor(locale), metaOptions(key, locale)),
}));

describe('search snippet lengths', () => {
  it('counts Japanese characters as double width', () => {
    expect(width('abc')).toBe(3);
    expect(width('便利なツール')).toBe(12);
  });

  it('keeps every title inside what a results page shows', () => {
    const long = pages.filter((p) => width(p.title) > TITLE_MAX).map((p) => `${p.path} (${width(p.title)}): ${p.title}`);
    expect(long).toEqual([]);
  });

  it('keeps every description inside what a results page shows, and not much shorter', () => {
    const off = pages
      .filter((p) => width(p.description) > DESCRIPTION_MAX || width(p.description) < DESCRIPTION_MIN)
      .map((p) => `${p.path} (${width(p.description)}): ${p.description}`);
    expect(off).toEqual([]);
  });
});
