import { describe, it, expect } from 'vitest';
import {
  FAVICON_PNGS,
  FAVICON_RENDER_SIZES,
  faviconEntries,
  iconHref,
  linkTags,
  sizedSvg,
  svgAspect,
  webManifest,
} from './favicon';

const info = { name: 'My Site', shortName: 'Site', themeColor: '#112233', backgroundColor: '#ffffff', base: '/' };
const fakePng = (size: number) => new Uint8Array([size & 255, 1, 2]);
const pngs = Object.fromEntries(FAVICON_RENDER_SIZES.map((s) => [s, fakePng(s)]));

describe('the file set', () => {
  it('renders 16, 32 and 48 for the ICO and 180, 192 and 512 for the PNGs', () => {
    expect(FAVICON_RENDER_SIZES).toEqual([16, 32, 48, 180, 192, 512]);
    expect(FAVICON_PNGS.map((p) => [p.size, p.name])).toEqual([
      [16, 'favicon-16x16.png'],
      [32, 'favicon-32x32.png'],
      [180, 'apple-touch-icon.png'],
      [192, 'android-chrome-192x192.png'],
      [512, 'android-chrome-512x512.png'],
    ]);
  });

  it('packs favicon.ico, the five PNGs and site.webmanifest, plus favicon.svg only when given one', () => {
    const names = faviconEntries({ pngs, manifest: info }).map((e) => e.name);
    expect(names).toEqual([
      'favicon.ico',
      'favicon-16x16.png',
      'favicon-32x32.png',
      'apple-touch-icon.png',
      'android-chrome-192x192.png',
      'android-chrome-512x512.png',
      'site.webmanifest',
    ]);
    const withSvg = faviconEntries({ pngs, manifest: info, svg: '<svg/>' }).map((e) => e.name);
    expect(withSvg).toContain('favicon.svg');
    expect(withSvg.length).toBe(8);
  });

  it('writes an ICO holding the 16, 32 and 48 PNGs', () => {
    const ico = faviconEntries({ pngs, manifest: info })[0]!.bytes;
    const v = new DataView(ico.buffer);
    expect(v.getUint16(4, true)).toBe(3);
    expect([ico[6], ico[22], ico[38]]).toEqual([16, 32, 48]);
  });

  it('copies each PNG in byte for byte', () => {
    const e = faviconEntries({ pngs, manifest: info }).find((x) => x.name === 'apple-touch-icon.png')!;
    expect([...e.bytes]).toEqual([180, 1, 2]);
  });

  it('refuses a set with a size missing', () => {
    const partial = { ...pngs };
    delete partial[180];
    expect(() => faviconEntries({ pngs: partial, manifest: info })).toThrow(/180/);
  });
});

describe('paths', () => {
  it('puts the icons at the site root by default and under a folder when asked', () => {
    expect(iconHref('/', 'favicon.ico')).toBe('/favicon.ico');
    expect(iconHref('', 'favicon.ico')).toBe('/favicon.ico');
    expect(iconHref('icons', 'favicon.ico')).toBe('/icons/favicon.ico');
    expect(iconHref('/static/icons/', 'a.png')).toBe('/static/icons/a.png');
  });
});

describe('webManifest', () => {
  it('lists the 192 and 512 icons with the names and colours given', () => {
    const m = JSON.parse(webManifest(info));
    expect(m).toEqual({
      name: 'My Site',
      short_name: 'Site',
      icons: [
        { src: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
        { src: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' },
      ],
      theme_color: '#112233',
      background_color: '#ffffff',
      display: 'standalone',
    });
  });
});

describe('linkTags', () => {
  it('names every file, under the folder given', () => {
    expect(linkTags({ ...info, base: '/icons' }, false)).toBe(
      [
        '<link rel="icon" href="/icons/favicon.ico" sizes="16x16 32x32 48x48">',
        '<link rel="icon" type="image/png" sizes="32x32" href="/icons/favicon-32x32.png">',
        '<link rel="icon" type="image/png" sizes="16x16" href="/icons/favicon-16x16.png">',
        '<link rel="apple-touch-icon" sizes="180x180" href="/icons/apple-touch-icon.png">',
        '<link rel="manifest" href="/icons/site.webmanifest">',
        '<meta name="theme-color" content="#112233">',
      ].join('\n'),
    );
  });

  it('adds the SVG icon when there is one', () => {
    expect(linkTags(info, true).split('\n')[1]).toBe('<link rel="icon" href="/favicon.svg" type="image/svg+xml">');
  });

  it('escapes a theme colour that would break out of the attribute', () => {
    expect(linkTags({ ...info, themeColor: '"><script>' }, false)).not.toContain('<script>');
  });
});

describe('SVG sizing', () => {
  it('reads the shape from width and height, or from the viewBox', () => {
    expect(svgAspect('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="100">')).toBe(2);
    expect(svgAspect('<svg viewBox="0 0 50 100" xmlns="http://www.w3.org/2000/svg">')).toBe(0.5);
    expect(svgAspect('<?xml version="1.0"?>\n<svg width="64px" height="64px">')).toBe(1);
    expect(svgAspect('<svg>')).toBe(1);
  });

  it('sets the root width and height, replacing any there', () => {
    const out = sizedSvg('<svg width="10" height="20" viewBox="0 0 10 20"><rect width="5" height="5"/></svg>', 512, 1024);
    expect(out).toBe('<svg width="512" height="1024" viewBox="0 0 10 20"><rect width="5" height="5"/></svg>');
    expect(sizedSvg('<svg viewBox="0 0 1 1"></svg>', 64, 64)).toBe('<svg width="64" height="64" viewBox="0 0 1 1"></svg>');
  });
});
