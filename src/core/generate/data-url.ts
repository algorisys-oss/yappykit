import { toBase64 } from '../crypto/hash';

/** Images as data: URLs, and the snippets that put one in a page. */

const starts = (b: Uint8Array, sig: number[], at = 0) => sig.every((x, i) => b[at + i] === x);
const ascii = (s: string) => Array.from(s, (c) => c.charCodeAt(0));

/** The image type from the file's first bytes. File names and the browser's guess are often wrong or empty. */
export function sniffImageType(b: Uint8Array): string | null {
  if (starts(b, [0x89, 0x50, 0x4e, 0x47])) return 'image/png';
  if (starts(b, [0xff, 0xd8, 0xff])) return 'image/jpeg';
  if (starts(b, ascii('GIF8'))) return 'image/gif';
  if (starts(b, ascii('RIFF')) && starts(b, ascii('WEBP'), 8)) return 'image/webp';
  if (starts(b, ascii('ftypavif'), 4) || starts(b, ascii('ftypavis'), 4)) return 'image/avif';
  if (starts(b, [0, 0, 1, 0])) return 'image/x-icon';
  if (starts(b, ascii('BM'))) return 'image/bmp';
  const head = new TextDecoder().decode(b.subarray(0, 512)).trimStart();
  if (/^(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*(<!DOCTYPE svg[^>]*>\s*)?<svg[\s>]/i.test(head)) return 'image/svg+xml';
  return null;
}

export const toDataUrl = (bytes: Uint8Array, type: string): string => `data:${type};base64,${toBase64(bytes)}`;

/** Characters of Base64 for `bytes` bytes: 4 for every 3, rounded up. */
export const encodedSize = (bytes: number): number => Math.ceil(bytes / 3) * 4;

const attr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function dataUrlSnippets(dataUrl: string, fileName: string) {
  const alt = fileName.replace(/\.[a-z0-9]+$/i, '');
  return {
    dataUrl,
    base64: dataUrl.slice(dataUrl.indexOf(',') + 1),
    html: `<img src="${dataUrl}" alt="${attr(alt)}" />`,
    css: `background-image: url("${dataUrl}");`,
    markdown: `![${alt.replace(/[[\]]/g, '')}](${dataUrl})`,
  };
}
