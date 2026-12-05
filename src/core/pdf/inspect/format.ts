/**
 * Small pure helpers the PDF inspector pages share: how a fact read out of a
 * file is put into words.
 */
import { analyzeText, words } from '../../text/analyze';
import type { ColourSpaceInfo } from './inspect';

/**
 * A PDF date (D:YYYYMMDDHHmmSSOHH'mm) as a person reads it.
 *
 * Every part after the year is optional in the format, so only what was
 * written is shown: a file that stores just the year says just the year, and
 * no time zone is invented for a date that names none.
 */
export function formatPdfDate(value: string): string {
  const m = /^D:(\d{4})(\d{2})?(\d{2})?(\d{2})?(\d{2})?(\d{2})?(Z|[+-]\d{2}'?\d{2}'?)?/.exec(value.trim());
  if (!m) return value;
  const [, y, mo, d, h, mi, s, zone] = m;
  let out = y!;
  if (mo) out += `-${mo}`;
  if (d) out += `-${d}`;
  if (h) out += ` ${h}:${mi ?? '00'}`;
  if (s) out += `:${s}`;
  if (zone === 'Z') out += ' UTC';
  else if (zone) out += ` ${zone.slice(0, 3)}:${zone.replace(/'/g, '').slice(3, 5)}`;
  return out;
}

/**
 * A name an attachment can be saved under.
 *
 * The name inside a PDF is whatever its author typed, and an author can type
 * "../../.bashrc". Browsers already refuse paths in a download name, but this
 * does not rely on that: only the last path segment survives, control
 * characters go, and a leading dot is dropped so the file is never hidden.
 */
export function safeFileName(raw: string): string {
  const last = raw.split(/[\\/]/).pop() ?? '';
  let clean = last
    .replace(/[\u0000-\u001f\u007f<>:"|?*]/g, '')
    .replace(/^[.\s]+/, '')
    .trim();
  if (clean.length > 120) {
    const ext = /\.[A-Za-z0-9]{1,8}$/.exec(clean)?.[0] ?? '';
    clean = clean.slice(0, 120 - ext.length) + ext;
  }
  return clean || 'attachment';
}

export interface WordStats {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  pages: number;
  /** 1-based pages with no text layer: blank, or a picture of text. */
  emptyPages: number[];
  perPage: { page: number; words: number }[];
  readingSeconds: number;
}

/** Counts over the text read from each page, using the site's one word rule (core/text/analyze). */
export function wordStats(pages: readonly string[]): WordStats {
  const all = pages.join('\n');
  const stats = analyzeText(all);
  const perPage = pages.map((p, i) => ({ page: i + 1, words: words(p).length }));
  return {
    words: stats.words,
    characters: stats.characters,
    charactersNoSpaces: stats.charactersNoSpaces,
    pages: pages.length,
    emptyPages: pages.flatMap((p, i) => (p.trim() === '' ? [i + 1] : [])),
    perPage,
    readingSeconds: stats.readingSeconds,
  };
}

export interface CountSummary {
  files: number;
  pages: number;
  singleSidedSheets: number;
  /** Each document starts on a fresh sheet, so an odd page count leaves one back blank. */
  doubleSidedSheets: number;
}

export function countSummary(pageCounts: readonly number[]): CountSummary {
  const pages = pageCounts.reduce((s, n) => s + n, 0);
  return {
    files: pageCounts.length,
    pages,
    singleSidedSheets: pages,
    doubleSidedSheets: pageCounts.reduce((s, n) => s + Math.ceil(n / 2), 0),
  };
}

const versionValue = (v: string) => {
  const [major, minor] = v.split('.').map(Number);
  return (major ?? 0) * 100 + (minor ?? 0);
};

/** The catalog's /Version wins only when it is later than the header, as the format says. */
export function effectiveVersion(header: string | null, catalog: string | null): string | null {
  if (!header) return catalog;
  if (!catalog) return header;
  return versionValue(catalog) > versionValue(header) ? catalog : header;
}

export function versionAtLeast(have: string | null, need: string): boolean {
  return have !== null && versionValue(have) >= versionValue(need);
}

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

export type ColourVerdict = 'cmyk' | 'rgb' | 'mixed' | 'gray' | 'none';

/**
 * The print shop's question, answered from every colour space in use.
 *
 * Spot colours (Separation, DeviceN) print as their own inks and go with CMYK
 * work, so they do not spoil a CMYK answer. Lab is device-independent like
 * RGB and has to be converted for press the same way, so it counts as RGB.
 */
export function colourVerdict(groups: readonly (readonly ColourSpaceInfo[])[]): ColourVerdict {
  const models = new Set(groups.flatMap((g) => g.map((s) => s.model)));
  const rgb = models.has('rgb') || models.has('lab');
  const cmyk = models.has('cmyk');
  if (rgb && cmyk) return 'mixed';
  if (rgb) return 'rgb';
  if (cmyk) return 'cmyk';
  if (models.has('gray') || models.has('spot')) return 'gray';
  return 'none';
}

/** Pages as a person writes them: three or more in a row become a range, so "1-4, 7". */
export function pageList(pages: readonly number[]): string {
  const out: string[] = [];
  for (let i = 0; i < pages.length; ) {
    let j = i;
    while (j + 1 < pages.length && pages[j + 1] === pages[j]! + 1) j++;
    if (j - i >= 2) out.push(`${pages[i]}-${pages[j]}`);
    else for (let k = i; k <= j; k++) out.push(String(pages[k]));
    i = j + 1;
  }
  return out.join(', ');
}
