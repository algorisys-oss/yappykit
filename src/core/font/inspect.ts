/**
 * Everything the font inspector shows about one font file.
 *
 * Built on the same range reads as the coverage tools (./sfnt): only the
 * tables it reports on are ever read, so a 20 MB CJK font costs a few table
 * reads rather than a 20 MB copy. WOFF2 is the exception, being one compressed
 * stream; it is read whole, and only where the browser can decode Brotli.
 */
import { parseCmap, EMPTY_COVERAGE, type Coverage } from './cmap';
import { readMetrics } from './metrics';
import { FontFormatError, openFonts, sniffFormat, type ByteSource, type FontResource } from './sfnt';
import { NAME, readNameRecords } from './names';
import { blockCoverage, type BlockCoverage } from './blocks';
import { openWoff2, type Decompress } from './woff2';

export interface FaceNames {
  family: string;
  style: string;
  fullName: string;
  version: string;
  postscriptName: string;
  copyright: string;
  trademark: string;
  manufacturer: string;
  designer: string;
  description: string;
  vendorUrl: string;
  designerUrl: string;
  license: string;
  licenseUrl: string;
  sampleText: string;
}

export interface Axis {
  tag: string;
  min: number;
  default: number;
  max: number;
}

export interface FaceReport {
  names: FaceNames;
  outlines: 'TrueType' | 'PostScript (CFF)' | 'PostScript (CFF2)' | 'Bitmap' | 'None found';
  /** From maxp: every glyph in the font, mapped to a character or not. */
  glyphCount: number | null;
  /** Characters the cmap maps to a glyph. */
  mapped: number;
  symbolic: boolean;
  coverage: Coverage;
  blocks: BlockCoverage[];
  weightClass: number | null;
  widthClass: number | null;
  italicAngle: number | null;
  fixedPitch: boolean | null;
  unitsPerEm: number | null;
  axes: Axis[];
  colour: string[];
  features: string[];
}

export interface FontReport {
  container: 'TrueType / OpenType' | 'Font collection' | 'WOFF' | 'WOFF2';
  faces: FaceReport[];
}

export async function inspectFont(src: ByteSource, options: { brotli: Decompress | null }): Promise<FontReport> {
  const format = sniffFormat(await src.read(0, 4));
  let resources: FontResource[];
  if (format === 'woff2') {
    if (!options.brotli) throw new FontFormatError('woff2');
    resources = [await openWoff2(await src.read(0, src.size), options.brotli)];
  } else {
    resources = await openFonts(src);
  }
  const container = format === 'woff2' ? 'WOFF2' : format === 'woff' ? 'WOFF' : format === 'collection' ? 'Font collection' : 'TrueType / OpenType';
  const faces: FaceReport[] = [];
  for (const r of resources) faces.push(await inspectFace(r));
  return { container, faces };
}

async function inspectFace(r: FontResource): Promise<FaceReport> {
  const [nameTable, cmapTable, maxp, fvar, gsub, gpos] = await Promise.all(
    ['name', 'cmap', 'maxp', 'fvar', 'GSUB', 'GPOS'].map((t) => r.read(t)),
  );
  const n = nameTable ? readNameRecords(nameTable) : new Map<number, string>();
  const get = (id: number) => n.get(id) ?? '';
  const family = get(NAME.typoFamily) || get(NAME.family);
  const style = get(NAME.typoStyle) || get(NAME.style);
  const coverage = cmapTable ? parseCmap(cmapTable) : EMPTY_COVERAGE;
  const metrics = await readMetrics(r);

  return {
    names: {
      family,
      style,
      fullName: get(NAME.fullName) || [family, style].filter(Boolean).join(' '),
      version: get(NAME.version),
      postscriptName: get(NAME.postscriptName),
      copyright: get(NAME.copyright),
      trademark: get(NAME.trademark),
      manufacturer: get(NAME.manufacturer),
      designer: get(NAME.designer),
      description: get(NAME.description),
      vendorUrl: get(NAME.vendorUrl),
      designerUrl: get(NAME.designerUrl),
      license: get(NAME.license),
      licenseUrl: get(NAME.licenseUrl),
      sampleText: get(NAME.sampleText),
    },
    outlines: r.has('glyf') ? 'TrueType' : r.has('CFF2') ? 'PostScript (CFF2)' : r.has('CFF ') ? 'PostScript (CFF)' : r.has('EBDT') || r.has('CBDT') || r.has('sbix') ? 'Bitmap' : 'None found',
    glyphCount: maxp && maxp.length >= 6 ? u16(maxp, 4) : null,
    mapped: coverage.count,
    symbolic: coverage.symbolic,
    coverage,
    blocks: blockCoverage(coverage),
    weightClass: metrics.weightClass,
    widthClass: metrics.widthClass,
    italicAngle: metrics.italicAngle,
    fixedPitch: metrics.fixedPitch,
    unitsPerEm: metrics.unitsPerEm,
    axes: fvar ? readAxes(fvar) : [],
    colour: ['COLR', 'CPAL', 'SVG ', 'sbix', 'CBDT'].filter((t) => r.has(t)).map((t) => t.trim()),
    features: [...new Set([...(gsub ? readFeatures(gsub) : []), ...(gpos ? readFeatures(gpos) : [])])].sort(),
  };
}

/** Feature tags in a GSUB or GPOS table's FeatureList, with duplicates (one per script) folded. */
export function readFeatures(table: Uint8Array): string[] {
  if (table.length < 10) return [];
  const list = u16(table, 6);
  if (list === 0 || list + 2 > table.length) return [];
  const count = u16(table, list);
  const out = new Set<string>();
  for (let i = 0; i < count; i++) {
    const at = list + 2 + i * 6;
    if (at + 4 > table.length) break;
    const tag = String.fromCharCode(table[at]!, table[at + 1]!, table[at + 2]!, table[at + 3]!);
    if (/^[\x20-\x7e]{4}$/.test(tag)) out.add(tag);
  }
  return [...out];
}

/** A variable font's axes, from fvar. */
export function readAxes(table: Uint8Array): Axis[] {
  if (table.length < 16) return [];
  const offset = u16(table, 4);
  const count = u16(table, 8);
  const size = u16(table, 10);
  const out: Axis[] = [];
  for (let i = 0; i < count; i++) {
    const at = offset + i * size;
    if (size < 20 || at + 20 > table.length) break;
    out.push({
      tag: String.fromCharCode(table[at]!, table[at + 1]!, table[at + 2]!, table[at + 3]!),
      min: fixed(table, at + 4),
      default: fixed(table, at + 8),
      max: fixed(table, at + 12),
    });
  }
  return out;
}

const FEATURES: Record<string, string> = {
  liga: 'Standard ligatures',
  dlig: 'Discretionary ligatures',
  hlig: 'Historical ligatures',
  clig: 'Contextual ligatures',
  calt: 'Contextual alternates',
  kern: 'Kerning',
  smcp: 'Small capitals',
  c2sc: 'Capitals to small capitals',
  pcap: 'Petite capitals',
  case: 'Case-sensitive forms',
  onum: 'Old-style figures',
  lnum: 'Lining figures',
  tnum: 'Tabular figures',
  pnum: 'Proportional figures',
  frac: 'Fractions',
  sups: 'Superscript',
  subs: 'Subscript',
  sinf: 'Scientific inferiors',
  ordn: 'Ordinals',
  zero: 'Slashed zero',
  salt: 'Stylistic alternates',
  swsh: 'Swashes',
  titl: 'Titling forms',
  locl: 'Localised forms',
  ccmp: 'Glyph composition',
  mark: 'Mark positioning',
  mkmk: 'Mark-to-mark positioning',
  aalt: 'Access all alternates',
  ss: 'Stylistic set',
  cv: 'Character variant',
};

export function featureLabel(tag: string): string {
  const set = /^(ss|cv)(\d\d)$/.exec(tag);
  if (set) return `${FEATURES[set[1]!]} ${Number(set[2])}`;
  return FEATURES[tag] ?? tag;
}

/** Features a reader would switch on or off by choice, as opposed to ones shaping needs. */
const TOGGLES = new Set(['liga', 'dlig', 'hlig', 'calt', 'kern', 'smcp', 'c2sc', 'pcap', 'case', 'onum', 'lnum', 'tnum', 'pnum', 'frac', 'sups', 'subs', 'sinf', 'ordn', 'zero', 'salt', 'swsh', 'titl']);

export function isToggleFeature(tag: string): boolean {
  return TOGGLES.has(tag) || /^(ss|cv)\d\d$/.test(tag);
}

function u16(b: Uint8Array, at: number): number {
  return ((b[at] ?? 0) << 8) | (b[at + 1] ?? 0);
}

function fixed(b: Uint8Array, at: number): number {
  const v = ((u16(b, at) << 16) | u16(b, at + 2)) | 0;
  return Math.round((v / 65536) * 1000) / 1000;
}
