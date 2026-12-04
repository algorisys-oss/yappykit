/**
 * What a dropped file is, and which tools take it (the home page's START square).
 *
 * Only the first few bytes are read, in the browser, plus the name and the type
 * the browser reports. The bytes win: a photo renamed to .pdf is still a photo,
 * and offering PDF tools for it would only fail one step later. Formats with no
 * signature (CSV, Markdown, plain text, SVG) fall back to the name.
 */
import type { AnyToolKey } from '../i18n/routes';

export const FILE_KINDS = ['image', 'pdf', 'video', 'spreadsheet', 'font', 'markdown', 'text', 'other'] as const;
export type FileKind = (typeof FILE_KINDS)[number];

/** How many leading bytes kindOf needs. */
export const SNIFF_BYTES = 16;

const starts = (b: Uint8Array, sig: readonly number[], at = 0) => sig.every((v, i) => b[at + i] === v);
const ascii = (b: Uint8Array, from: number, len: number) =>
  String.fromCharCode(...b.subarray(from, from + len));

const IMAGE_BRANDS = ['heic', 'heix', 'hevc', 'heim', 'heis', 'mif1', 'msf1', 'avif', 'avis'];

export function kindOf(head: Uint8Array, name: string, mime: string): FileKind {
  const ext = (name.match(/\.([a-z0-9]+)$/i)?.[1] ?? '').toLowerCase();

  if (starts(head, [0xff, 0xd8, 0xff])) return 'image';
  if (starts(head, [0x89, 0x50, 0x4e, 0x47])) return 'image';
  if (ascii(head, 0, 4) === 'GIF8') return 'image';
  if (ascii(head, 0, 4) === 'RIFF' && ascii(head, 8, 4) === 'WEBP') return 'image';
  if (starts(head, [0x42, 0x4d]) && ext === 'bmp') return 'image';
  if (ascii(head, 0, 5) === '%PDF-') return 'pdf';
  if (ascii(head, 4, 4) === 'ftyp') {
    return IMAGE_BRANDS.includes(ascii(head, 8, 4)) ? 'image' : 'video';
  }
  if (starts(head, [0x1a, 0x45, 0xdf, 0xa3])) return 'video';
  if (starts(head, [0x00, 0x01, 0x00, 0x00]) || ['OTTO', 'wOFF', 'wOF2', 'true'].includes(ascii(head, 0, 4))) {
    return 'font';
  }
  // An .xlsx is a zip, and so is everything else in a zip, so only the name
  // can tell them apart.
  if (starts(head, [0x50, 0x4b, 0x03, 0x04])) {
    return ['xlsx', 'ods', 'xls'].includes(ext) ? 'spreadsheet' : 'other';
  }
  if (starts(head, [0xd0, 0xcf, 0x11, 0xe0]) && ext === 'xls') return 'spreadsheet';

  // No signature: text formats, decided by name and reported type.
  if (ext === 'svg' || mime === 'image/svg+xml') return 'image';
  if (['csv', 'tsv'].includes(ext) || mime === 'text/csv') return 'spreadsheet';
  if (['md', 'markdown', 'mdown', 'mkd', 'mmd', 'mermaid'].includes(ext) || mime === 'text/markdown') {
    return 'markdown';
  }
  if (ext === 'txt' || mime === 'text/plain') return 'text';
  return 'other';
}

/** Most likely job first. Every key is checked against the route table in tests. */
const TOOLS: Record<FileKind, readonly AnyToolKey[]> = {
  image: [
    'image-compress',
    'image-resize',
    'image-convert',
    'image-crop',
    'passport-photo',
    'metadata-remove',
    'image-to-pdf',
    'image-watermark',
    'document-scan',
    'color-picker',
    'screenshot-stitch',
    'screenshot-split',
  ],
  pdf: ['pdf-compress', 'pdf-merge', 'pdf-split', 'pdf-to-text', 'pdf-to-images', 'pdf-password', 'redact'],
  video: [
    'video-compress',
    'video-trim',
    'video-gif',
    'video-extract-audio',
    'video-mute',
    'video-speed',
    'video-frame',
    'video-reframe',
    'video-blur',
  ],
  spreadsheet: ['spreadsheet-compare', 'sheet-clean', 'sheet-convert'],
  font: ['font-coverage', 'font-style'],
  markdown: ['markdown-to-pdf', 'mermaid-editor'],
  text: ['markdown-to-pdf', 'sheet-convert', 'file-inspect'],
  other: ['file-inspect'],
};

export function toolsForKind(kind: FileKind): readonly AnyToolKey[] {
  return TOOLS[kind];
}

/** Read just enough of a file to place it. */
export async function sniff(file: File): Promise<FileKind> {
  const head = new Uint8Array(await file.slice(0, SNIFF_BYTES).arrayBuffer());
  return kindOf(head, file.name, file.type);
}
