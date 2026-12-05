/**
 * A favicon set: the files a site needs for browser tabs, bookmarks, iPhone
 * home screens and Android installs, and the tags that point at them.
 *
 * The sizes are the long-settled ones: an ICO holding 16, 32 and 48 for tabs
 * and Windows, a 180 pixel apple-touch-icon (the size iOS asks for on current
 * iPhones), and 192 and 512 pixel PNGs, which are the two sizes Chrome looks
 * for in a web app manifest before it offers to install a site. The ICO is
 * written by ../ico, so this module only decides what goes in the box.
 */
import { buildIco } from '../ico/ico';
import { escapeHtml } from '../../css/escape';
import type { ZipEntry } from '../../archive/zip';

export const FAVICON_ICO_SIZES = [16, 32, 48] as const;

export const FAVICON_PNGS = [
  { size: 16, name: 'favicon-16x16.png' },
  { size: 32, name: 'favicon-32x32.png' },
  { size: 180, name: 'apple-touch-icon.png' },
  { size: 192, name: 'android-chrome-192x192.png' },
  { size: 512, name: 'android-chrome-512x512.png' },
] as const;

/** Every size that has to be drawn once to fill the ICO and the PNGs. */
export const FAVICON_RENDER_SIZES = [...new Set<number>([...FAVICON_ICO_SIZES, ...FAVICON_PNGS.map((p) => p.size)])].sort((a, b) => a - b);

export interface ManifestInfo {
  name: string;
  shortName: string;
  themeColor: string;
  backgroundColor: string;
  /** The folder on the site the files go in, such as "/" or "/icons". */
  base: string;
}

/** The address of one icon on the site, always absolute from the root. */
export function iconHref(base: string, file: string): string {
  const parts = base.split('/').filter(Boolean);
  return `/${[...parts, file].join('/')}`;
}

export function webManifest(info: ManifestInfo): string {
  const icon = (size: number) => ({ src: iconHref(info.base, `android-chrome-${size}x${size}.png`), sizes: `${size}x${size}`, type: 'image/png' });
  return JSON.stringify(
    {
      name: info.name,
      short_name: info.shortName,
      icons: [icon(192), icon(512)],
      theme_color: info.themeColor,
      background_color: info.backgroundColor,
      display: 'standalone',
    },
    null,
    2,
  );
}

/** The tags to paste into the page's <head>. */
export function linkTags(info: ManifestInfo, svg: boolean): string {
  const at = (f: string) => escapeHtml(iconHref(info.base, f));
  return [
    `<link rel="icon" href="${at('favicon.ico')}" sizes="16x16 32x32 48x48">`,
    ...(svg ? [`<link rel="icon" href="${at('favicon.svg')}" type="image/svg+xml">`] : []),
    `<link rel="icon" type="image/png" sizes="32x32" href="${at('favicon-32x32.png')}">`,
    `<link rel="icon" type="image/png" sizes="16x16" href="${at('favicon-16x16.png')}">`,
    `<link rel="apple-touch-icon" sizes="180x180" href="${at('apple-touch-icon.png')}">`,
    `<link rel="manifest" href="${at('site.webmanifest')}">`,
    `<meta name="theme-color" content="${escapeHtml(info.themeColor)}">`,
  ].join('\n');
}

/** Every file in the download, in the order a person reads the list. */
export function faviconEntries(input: { pngs: Record<number, Uint8Array>; manifest: ManifestInfo; svg?: string }): ZipEntry[] {
  const png = (size: number) => {
    const bytes = input.pngs[size];
    if (!bytes) throw new Error(`The ${size} pixel icon is missing.`);
    return bytes;
  };
  const enc = new TextEncoder();
  return [
    { name: 'favicon.ico', bytes: buildIco(FAVICON_ICO_SIZES.map((size) => ({ size, png: png(size) }))) },
    ...(input.svg !== undefined ? [{ name: 'favicon.svg', bytes: enc.encode(input.svg) }] : []),
    ...FAVICON_PNGS.map((p) => ({ name: p.name, bytes: png(p.size) })),
    { name: 'site.webmanifest', bytes: enc.encode(webManifest(input.manifest)) },
  ];
}

const ROOT = /<svg\b[^>]*>/i;
const attr = (tag: string, name: string) => new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i').exec(tag);
const length = (tag: string, name: string) => {
  const m = attr(tag, name);
  const raw = m ? (m[1] ?? m[2] ?? '') : '';
  // A percentage or an em says nothing about the drawing's own shape.
  return /^\s*[\d.]+\s*(px)?\s*$/.test(raw) ? parseFloat(raw) : NaN;
};

/**
 * Width over height of an SVG, from its root element: width and height in
 * pixels when it has them, else the viewBox, else square. An SVG with neither
 * has no shape of its own, and an icon is square anyway.
 */
export function svgAspect(svg: string): number {
  const tag = ROOT.exec(svg)?.[0] ?? '';
  const w = length(tag, 'width');
  const h = length(tag, 'height');
  if (w > 0 && h > 0) return w / h;
  const vb = attr(tag, 'viewBox');
  const box = (vb?.[1] ?? vb?.[2] ?? '').trim().split(/[\s,]+/).map(Number);
  if (box.length === 4 && box[2]! > 0 && box[3]! > 0) return box[2]! / box[3]!;
  return 1;
}

/**
 * The SVG with its root's width and height set. A browser draws an SVG with
 * no size of its own at 300 by 150 or not at all, so it is given one before
 * it is painted onto a canvas.
 */
export function sizedSvg(svg: string, w: number, h: number): string {
  return svg.replace(ROOT, (tag) => {
    const bare = tag.replace(/\s(?:width|height)\s*=\s*(?:"[^"]*"|'[^']*')/gi, '');
    return bare.replace(/^<svg/i, `<svg width="${w}" height="${h}"`);
  });
}
