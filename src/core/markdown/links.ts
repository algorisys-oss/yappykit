/**
 * Sorting, filtering and exporting the links found in a Markdown document
 * (core/text/extract finds them).
 */
import type { MarkdownLink } from '../text/extract';

export type LinkKind = 'image' | 'section' | 'email' | 'page';

export function linkKind(link: MarkdownLink): LinkKind {
  if (link.image) return 'image';
  if (link.url.startsWith('#')) return 'section';
  if (/^mailto:/i.test(link.url)) return 'email';
  return 'page';
}

export type LinkShow = 'all' | 'links' | 'images';

export function pickLinks(links: MarkdownLink[], opts: { show: LinkShow; unique: boolean }): MarkdownLink[] {
  const seen = new Set<string>();
  return links.filter((l) => {
    if (opts.show === 'links' && l.image) return false;
    if (opts.show === 'images' && !l.image) return false;
    if (!opts.unique) return true;
    if (seen.has(l.url)) return false;
    seen.add(l.url);
    return true;
  });
}

function csvCell(s: string): string {
  // A cell starting with = + - or @ runs as a formula in Excel and Sheets.
  const v = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return /[",\r\n]/.test(v) || v !== s ? `"${v.replace(/"/g, '""')}"` : v;
}

export function linksCsv(links: MarkdownLink[]): string {
  const rows = [['text', 'url', 'kind'], ...links.map((l) => [l.text, l.url, linkKind(l)])];
  return rows.map((r) => r.map(csvCell).join(',')).join('\r\n') + '\r\n';
}

export function linkSummary(links: MarkdownLink[]): string {
  if (!links.length) return 'No links or images found.';
  const images = links.filter((l) => l.image).length;
  const plain = links.length - images;
  return `${links.length} found: ${plain} ${plain === 1 ? 'link' : 'links'}, ${images} ${images === 1 ? 'image' : 'images'}.`;
}
