/**
 * Heading and body font pairs: the data and the CSS.
 *
 * Every font here is one the visitor's own device already has (or a file they
 * opened). Nothing is fetched, so a curated pair is only a suggestion "if
 * installed", and the CSS always ends in a generic family so it degrades to
 * something sensible where the named font is missing.
 */

export type Generic = 'serif' | 'sans-serif' | 'monospace' | 'cursive';

export interface FontPick {
  family: string;
  generic: Generic;
  /** Tried in order after `family`, before the generic: the same design under another platform's name. */
  fallbacks?: string[];
}

export interface WeightedPick extends FontPick {
  weight: number;
}

/** CSS keywords that must not be quoted, or they stop meaning "the browser's own". */
export const GENERIC_FAMILIES: { family: string; label: string }[] = [
  { family: 'serif', label: 'Serif (the browser’s default)' },
  { family: 'sans-serif', label: 'Sans-serif (the browser’s default)' },
  { family: 'monospace', label: 'Monospace (the browser’s default)' },
  { family: 'cursive', label: 'Cursive (the browser’s default)' },
  { family: 'system-ui', label: 'System UI (this device’s interface font)' },
  { family: 'ui-serif', label: 'UI serif (Apple devices)' },
  { family: 'ui-sans-serif', label: 'UI sans-serif (Apple devices)' },
  { family: 'ui-rounded', label: 'UI rounded (Apple devices)' },
  { family: 'ui-monospace', label: 'UI monospace (Apple devices)' },
];

const KEYWORDS = new Set(GENERIC_FAMILIES.map((g) => g.family));

/** A family name from a font file or the OS, with control characters and stray spaces taken out. */
export function cleanFamilyName(name: string): string {
  return name.replace(/[\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim();
}

export function quoteFamily(name: string): string {
  const clean = cleanFamilyName(name);
  if (KEYWORDS.has(clean)) return clean;
  return `"${clean.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
}

export function fontStack(pick: FontPick): string {
  const names = [pick.family, ...(pick.fallbacks ?? [])];
  const parts = names.map(quoteFamily);
  if (!names.includes(pick.generic)) parts.push(pick.generic);
  return parts.join(', ');
}

/** The generic family a font most likely belongs to, read from its name. A guess, used only for the fallback. */
export function guessGeneric(family: string): Generic {
  const f = family.toLowerCase();
  if (/mono|code|courier|consol|menlo|typewriter|terminal/.test(f)) return 'monospace';
  if (/script|brush|hand|cursive|callig|chancery/.test(f)) return 'cursive';
  if (/sans|grotesk|grotesque|gothic|helvet|arial|verdana|tahoma|segoe|trebuchet|futura|avenir|gill|calibri|candara|roboto|inter\b|lato|ubuntu|cantarell|dejavu sans/.test(f)) return 'sans-serif';
  if (/serif|times|georgia|garamond|baskerville|palatino|book|roman|didot|caslon|bodoni|minion|cambria|constantia|charter|rockwell|slab|antiqua/.test(f)) return 'serif';
  return 'sans-serif';
}

export interface ClassicPair {
  name: string;
  heading: FontPick;
  body: FontPick;
  /** Where the fonts usually come from, so "not found" makes sense. */
  where: string;
}

export const CLASSIC_PAIRS: ClassicPair[] = [
  {
    name: 'Georgia and Verdana',
    heading: { family: 'Georgia', generic: 'serif' },
    body: { family: 'Verdana', generic: 'sans-serif' },
    where: 'Windows and macOS',
  },
  {
    name: 'Helvetica Neue and Georgia',
    heading: { family: 'Helvetica Neue', generic: 'sans-serif', fallbacks: ['Arial'] },
    body: { family: 'Georgia', generic: 'serif' },
    where: 'macOS; Arial stands in on Windows',
  },
  {
    name: 'Gill Sans and Palatino',
    heading: { family: 'Gill Sans', generic: 'sans-serif', fallbacks: ['Gill Sans MT'] },
    body: { family: 'Palatino', generic: 'serif', fallbacks: ['Palatino Linotype', 'Book Antiqua'] },
    where: 'macOS, and Windows with Microsoft Office',
  },
  {
    name: 'Baskerville and Avenir',
    heading: { family: 'Baskerville', generic: 'serif', fallbacks: ['Baskerville Old Face'] },
    body: { family: 'Avenir Next', generic: 'sans-serif', fallbacks: ['Avenir', 'Segoe UI'] },
    where: 'macOS',
  },
  {
    name: 'Futura and Garamond',
    heading: { family: 'Futura', generic: 'sans-serif', fallbacks: ['Century Gothic'] },
    body: { family: 'Garamond', generic: 'serif', fallbacks: ['EB Garamond'] },
    where: 'macOS, and Windows with Microsoft Office',
  },
  {
    name: 'Didot and Helvetica Neue',
    heading: { family: 'Didot', generic: 'serif', fallbacks: ['Bodoni MT'] },
    body: { family: 'Helvetica Neue', generic: 'sans-serif', fallbacks: ['Arial'] },
    where: 'macOS',
  },
  {
    name: 'Trebuchet MS and Georgia',
    heading: { family: 'Trebuchet MS', generic: 'sans-serif' },
    body: { family: 'Georgia', generic: 'serif' },
    where: 'Windows and macOS',
  },
  {
    name: 'Rockwell and Verdana',
    heading: { family: 'Rockwell', generic: 'serif' },
    body: { family: 'Verdana', generic: 'sans-serif' },
    where: 'macOS, and Windows with Microsoft Office',
  },
  {
    name: 'Courier New and Georgia',
    heading: { family: 'Courier New', generic: 'monospace' },
    body: { family: 'Georgia', generic: 'serif' },
    where: 'Windows and macOS',
  },
  {
    name: 'Arial Black and Arial',
    heading: { family: 'Arial Black', generic: 'sans-serif' },
    body: { family: 'Arial', generic: 'sans-serif' },
    where: 'Windows and macOS',
  },
  {
    name: 'Times New Roman and Arial',
    heading: { family: 'Times New Roman', generic: 'serif' },
    body: { family: 'Arial', generic: 'sans-serif' },
    where: 'Windows and macOS',
  },
];

const FORMATS: Record<string, string> = { woff2: 'woff2', woff: 'woff', ttf: 'truetype', otf: 'opentype' };

/** CSS for the pair, with an @font-face for each font that came from a file the visitor would host themselves. */
export function pairCss(heading: WeightedPick, body: WeightedPick, files: { family: string; fileName: string }[]): string {
  let css = '';
  for (const f of files) {
    const ext = /\.([a-z0-9]+)$/i.exec(f.fileName)?.[1]?.toLowerCase() ?? '';
    const format = FORMATS[ext];
    const url = f.fileName.replace(/["\\\n]/g, '');
    css += `@font-face {\n  font-family: ${quoteFamily(f.family)};\n  src: url("${url}")${format ? ` format("${format}")` : ''};\n  font-display: swap;\n}\n\n`;
  }
  css += `h1, h2, h3, h4, h5, h6 {\n  font-family: ${fontStack(heading)};\n  font-weight: ${heading.weight};\n}\n\n`;
  css += `body {\n  font-family: ${fontStack(body)};\n  font-weight: ${body.weight};\n}\n`;
  return css;
}
