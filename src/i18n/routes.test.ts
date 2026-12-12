import { describe, it, expect } from 'vitest';
import { LOCALES, splitLocale, DEFAULT_LOCALE } from './locales';
import { buildRedirects } from '../prerender/render';
import {
  CATEGORIES,
  TOOL_CATEGORY,
  toolsInCategory,
  ROUTES,
  TOOL_KEYS,
  pathFor,
  resolveRoute,
  alternatesFor,
  allPaths,
  relatedTools,
  redirects,
  categoryRouteKey,
  categoryFor,
  categoriesFor,
  categoryHasTools,
} from './routes';

describe('splitLocale', () => {
  it('treats an unprefixed path as the default locale', () => {
    expect(splitLocale('/compress-image-to-size')).toEqual({
      locale: 'en',
      rest: '/compress-image-to-size',
    });
  });

  it('extracts a known locale prefix', () => {
    expect(splitLocale('/es/comprimir-imagen')).toEqual({ locale: 'es', rest: '/comprimir-imagen' });
  });

  it('maps a bare locale prefix to the root path', () => {
    expect(splitLocale('/de')).toEqual({ locale: 'de', rest: '/' });
  });

  it('does not mistake a tool slug for a locale prefix', () => {
    expect(splitLocale('/passport-photo').locale).toBe('en');
  });
});

describe('pathFor', () => {
  it('keeps every English URL at the root, unchanged from before i18n', () => {
    expect(pathFor('home', 'en')).toBe('/');
    expect(pathFor('image-compress', 'en')).toBe('/compress-image-to-size');
    expect(pathFor('metadata-remove', 'en')).toBe('/remove-image-metadata');
    expect(pathFor('spreadsheet-compare', 'en')).toBe('/compare-spreadsheets');
    expect(pathFor('video-compress', 'en')).toBe('/compress-video-to-size');
    expect(pathFor('passport-photo', 'en')).toBe('/passport-photo');
    expect(pathFor('document-scan', 'en')).toBe('/scan-document');
    expect(pathFor('mouse-test', 'en')).toBe('/mouse-test');
    expect(pathFor('keyboard-test', 'en')).toBe('/keyboard-test');
    expect(pathFor('ruler', 'en')).toBe('/online-ruler');
    expect(pathFor('pdf-compress', 'en')).toBe('/compress-pdf-to-size');
    expect(pathFor('camera-mic-test', 'en')).toBe('/webcam-microphone-test');
    expect(pathFor('random-word', 'en')).toBe('/random-word-generator');
    expect(pathFor('pdf-merge', 'en')).toBe('/merge-pdf');
    expect(pathFor('screenshot-stitch', 'en')).toBe('/stitch-screenshots');
    expect(pathFor('font-coverage', 'en')).toBe('/font-character-checker');
    expect(pathFor('font-style', 'en')).toBe('/font-style-finder');
    expect(pathFor('about', 'en')).toBe('/about');
  });

  it('prefixes and translates the slug for other locales', () => {
    expect(pathFor('home', 'es')).toBe('/es');
    expect(pathFor('image-compress', 'de')).toBe('/de/bild-auf-groesse-komprimieren');
    expect(pathFor('passport-photo', 'tr')).toBe('/tr/vesikalik-fotograf');
  });

  it('serves the un-localized privacy policy at one URL for every locale', () => {
    for (const l of LOCALES) expect(pathFor('privacy', l.code)).toBe('/privacy');
  });
});

describe('resolveRoute', () => {
  it('round-trips every route in every locale', () => {
    for (const key of Object.keys(ROUTES) as (keyof typeof ROUTES)[]) {
      for (const l of LOCALES) {
        const path = pathFor(key, l.code);
        const hit = resolveRoute(path);
        const c = categoryFor(key);
        if (c && !categoryHasTools(c, l.code)) {
          // A hub with nothing in it in this language is not a page there.
          expect(hit, `${key} @ ${l.code}`).toBeNull();
          continue;
        }
        expect(hit, `${key} @ ${l.code} -> ${path}`).not.toBeNull();
        expect(hit!.key).toBe(key);
        // Privacy is deliberately single-locale, so it always resolves as default.
        expect(hit!.locale).toBe(ROUTES[key].localized ? l.code : DEFAULT_LOCALE);
      }
    }
  });

  it('returns null for an unknown path', () => {
    expect(resolveRoute('/nope')).toBeNull();
    expect(resolveRoute('/es/nope')).toBeNull();
  });
});

describe('slug uniqueness', () => {
  it('never collides within a locale', () => {
    for (const l of LOCALES) {
      const paths = (Object.keys(ROUTES) as (keyof typeof ROUTES)[]).map((k) => pathFor(k, l.code));
      expect(new Set(paths).size, `duplicate path in ${l.code}`).toBe(paths.length);
    }
  });

  it('never lets a slug shadow a locale prefix', () => {
    const prefixes = new Set(LOCALES.map((l) => l.prefix).filter(Boolean));
    for (const key of Object.keys(ROUTES) as (keyof typeof ROUTES)[]) {
      for (const l of LOCALES) {
        const first = pathFor(key, l.code).split('/')[1] ?? '';
        if (l.code === DEFAULT_LOCALE && first) {
          expect(prefixes.has(first), `${key} shadows locale /${first}`).toBe(false);
        }
      }
    }
  });
});

describe('alternatesFor', () => {
  it('emits one hreflang per locale plus x-default for a localized route', () => {
    const alts = alternatesFor('image-compress');
    expect(alts).toHaveLength(LOCALES.length + 1);
    expect(alts.filter((a) => a.hreflang === 'x-default')).toHaveLength(1);
    expect(alts.find((a) => a.hreflang === 'x-default')!.href).toBe(
      'https://yappykit.com/compress-image-to-size',
    );
    expect(alts.find((a) => a.hreflang === 'es')!.href).toBe(
      'https://yappykit.com/es/comprimir-imagen-a-un-tamano',
    );
  });

  it('emits no alternates for an un-localized route', () => {
    expect(alternatesFor('privacy')).toEqual([]);
  });
});

describe('allPaths', () => {
  it('lists one entry per localized route per locale, plus one per single-locale page', () => {
    const keys = Object.keys(ROUTES) as (keyof typeof ROUTES)[];
    const localized = keys.filter((k) => ROUTES[k].localized && !categoryFor(k)).length;
    const singleLocale = keys.filter((k) => !ROUTES[k].localized).length;
    const hubs = LOCALES.reduce((n, l) => n + categoriesFor(l.code).length, 0);
    expect(allPaths()).toHaveLength(localized * LOCALES.length + singleLocale + hubs);
  });

  it('covers every tool', () => {
    expect(TOOL_KEYS).toHaveLength(46);
  });
});

describe('relatedTools', () => {
  it('links a tool to its topical neighbours, not to its table neighbours', () => {
    // The regression this replaced: the cyclic walk sent /merge-pdf to
    // screenshot-stitch, image-compress and metadata-remove, and never to the
    // other PDF tools.
    expect(relatedTools('pdf-merge')).toContain('pdf-compress');
    expect(relatedTools('pdf-compress')).toContain('pdf-merge');
    expect(relatedTools('mouse-test')).toContain('keyboard-test');
    expect(relatedTools('image-compress')).toContain('metadata-remove');
  });

  it('returns exactly `count` distinct tools, never the page itself', () => {
    for (const key of TOOL_KEYS) {
      const related = relatedTools(key);
      expect(related, `${key}`).toHaveLength(3);
      expect(new Set(related).size, `${key} has a duplicate`).toBe(3);
      expect(related, `${key} links to itself`).not.toContain(key);
    }
  });

  it('leaves no tool orphaned — every tool is linked to from another tool', () => {
    const inbound = new Set(TOOL_KEYS.flatMap((k) => relatedTools(k)));
    for (const key of TOOL_KEYS) {
      expect(inbound.has(key), `${key} has no inbound related link`).toBe(true);
    }
  });

  it('pads from the catalogue when the topical list is shorter than `count`', () => {
    const related = relatedTools('pdf-merge', 6);
    expect(related).toHaveLength(6);
    expect(new Set(related).size).toBe(6);
    expect(related).not.toContain('pdf-merge');
    // The topical neighbours still come first.
    expect(related.slice(0, 3)).toContain('pdf-compress');
  });

  it('returns nothing for a key that is not a tool', () => {
    expect(relatedTools('home' as never)).toEqual([]);
  });
});

describe('redirects', () => {
  it('sends every retired URL to the page it became', () => {
    const hits = redirects();
    expect(hits.length).toBeGreaterThan(0);
    for (const { from, to } of hits) {
      expect(resolveRoute(from), `${from} is still a live route`).toBeNull();
      expect(resolveRoute(to), `${to} is not a route`).not.toBeNull();
    }
  });

  it('covers the font tool rename in every locale, including the ones that used the English slug', () => {
    const map = new Map(redirects().map((r) => [r.from, r.to]));
    expect(map.get('/font-finder')).toBe('/font-character-checker');
    expect(map.get('/es/buscador-de-fuentes')).toBe('/es/comprobar-caracteres-de-fuente');
    // Japanese and Arabic carry the English slug, so they moved too.
    expect(map.get('/ja/font-finder')).toBe('/ja/font-character-checker');
    expect(map.get('/ar/font-finder')).toBe('/ar/font-character-checker');
  });

  it('sends each decode-only slug to the page that encodes and decodes', () => {
    const map = new Map(redirects().map((r) => [r.from, r.to]));
    expect(map.get('/base64-decode')).toBe('/base64');
    expect(map.get('/url-decoder')).toBe('/url-encoder');
    expect(map.get('/html-decode')).toBe('/html-entities');
    expect(map.get('/hex-decoder')).toBe('/hex-encoder');
  });

  it('sends the remove-password search to the Unlock PDF tool, and keeps /unlock-pdf a real page', () => {
    const map = new Map(redirects().map((r) => [r.from, r.to]));
    // /unlock-pdf is now its own tool, so it must NOT be a redirect.
    expect(map.has('/unlock-pdf')).toBe(false);
    expect(resolveRoute('/unlock-pdf')).not.toBeNull();
    expect(map.get('/remove-pdf-password')).toBe(pathFor('unlock-pdf', 'en'));
  });

  it('writes the decode-only slugs into _redirects as permanent', () => {
    expect(buildRedirects()).toContain('/base64-decode /base64 301');
  });

  it('never redirects a URL to itself', () => {
    for (const { from, to } of redirects()) expect(from).not.toBe(to);
  });

  it('keeps the locale, so a retired Spanish URL does not land on English', () => {
    for (const { from, to } of redirects()) {
      expect(splitLocale(to).locale, `${from} -> ${to} changed locale`).toBe(
        splitLocale(from).locale,
      );
    }
  });
});

describe('tool categories', () => {
  it('files every tool exactly once, so none drops out of every filter', () => {
    const counted = CATEGORIES.flatMap((c) => toolsInCategory(c));
    expect(counted.sort()).toEqual([...TOOL_KEYS].sort());
  });

  it('shows only categories that have tools, so no space or deck finds nothing', () => {
    for (const l of LOCALES) {
      for (const c of categoriesFor(l.code)) expect(categoryHasTools(c, l.code)).toBe(true);
    }
    // Every language has the long-standing six at least.
    for (const l of LOCALES) {
      expect(categoriesFor(l.code)).toEqual(expect.arrayContaining(['image', 'pdf', 'video', 'data', 'text', 'device']));
    }
  });

  it('uses only declared categories', () => {
    for (const [tool, category] of Object.entries(TOOL_CATEGORY)) {
      expect(CATEGORIES, `${tool}`).toContain(category);
    }
  });
});

describe('category hub routes', () => {
  it('gives every category a page in each locale where it has tools, and none where it is empty', () => {
    for (const c of CATEGORIES) {
      const key = categoryRouteKey(c);
      expect(ROUTES[key], `${c} has no route`).toBeDefined();
      expect(ROUTES[key].localized).toBe(true);
      for (const l of LOCALES) {
        expect(resolveRoute(pathFor(key, l.code))).toEqual(
          categoryHasTools(c, l.code) ? { key, locale: l.code } : null,
        );
      }
    }
  });

  it('keeps the English hub URLs short and stable', () => {
    expect(pathFor(categoryRouteKey('image'), 'en')).toBe('/images');
    expect(pathFor(categoryRouteKey('pdf'), 'en')).toBe('/pdf');
    expect(pathFor(categoryRouteKey('video'), 'en')).toBe('/videos');
    expect(pathFor(categoryRouteKey('data'), 'en')).toBe('/spreadsheets');
    expect(pathFor(categoryRouteKey('text'), 'en')).toBe('/text');
    expect(pathFor(categoryRouteKey('design'), 'en')).toBe('/design');
    expect(pathFor(categoryRouteKey('device'), 'en')).toBe('/device-tests');
  });

  it('reads back the category from its route key', () => {
    for (const c of CATEGORIES) expect(categoryFor(categoryRouteKey(c))).toBe(c);
    expect(categoryFor('home')).toBeNull();
    expect(categoryFor('image-compress')).toBeNull();
  });

  it('translates the hub slug, like every other localized page', () => {
    expect(pathFor(categoryRouteKey('image'), 'es')).toBe('/es/imagenes');
    expect(pathFor(categoryRouteKey('pdf'), 'de')).toBe('/de/pdf');
    // Japanese and Arabic keep the English slug, as the tool routes do.
    expect(pathFor(categoryRouteKey('video'), 'ja')).toBe('/ja/videos');
    expect(pathFor(categoryRouteKey('video'), 'ar')).toBe('/ar/videos');
  });

  it('is in the sitemap and the hreflang cluster', () => {
    const paths = allPaths().map((p) => p.path);
    for (const l of LOCALES) {
      for (const c of CATEGORIES) {
        const p = pathFor(categoryRouteKey(c), l.code);
        if (categoryHasTools(c, l.code)) expect(paths).toContain(p);
        else expect(paths).not.toContain(p);
      }
    }
    expect(alternatesFor(categoryRouteKey('image'))).toHaveLength(LOCALES.length + 1);
    // An empty hub is in nobody's hreflang cluster. Checked over every hub, as
    // the catalogue fills the last empty ones.
    for (const c of CATEGORIES)
      if (!LOCALES.some((l) => categoryHasTools(c, l.code))) expect(alternatesFor(categoryRouteKey(c))).toEqual([]);
    // A hub of English-only tools exists in English alone.
    for (const c of ['business', 'social'] as const)
      expect(alternatesFor(categoryRouteKey(c)).map((a) => a.hreflang)).toEqual(['en', 'x-default']);
  });
});
