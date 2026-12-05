import { describe, it, expect } from 'vitest';
import { buildHead, structuredData, metaFor, esc, jsonLd, htmlAttrs } from './head';
import { LOCALES } from '../i18n/locales';
import {
  CATEGORIES,
  ROUTE_KEYS,
  ROUTES,
  categoryRouteKey,
  isEnglishTool,
  toolsFor,
  urlFor,
} from '../i18n/routes';
import en from '../i18n/messages/en';
import { ENGLISH_COPY } from '../catalogue/copy';
import { toolInfo } from '../lib/tools';

const M = en;

describe('the canonical bug this module exists to fix', () => {
  it('never points a tool page at the home page', () => {
    const head = buildHead({ key: 'image-compress', locale: 'en', messages: M });
    expect(head).toContain('<link rel="canonical" href="https://yappykit.com/compress-image-to-size" />');
    expect(head).not.toContain('<link rel="canonical" href="https://yappykit.com/" />');
  });

  it('gives every route in every locale its own self-referential canonical', () => {
    for (const key of ROUTE_KEYS) {
      for (const l of LOCALES) {
        if (!ROUTES[key].localized && l.code !== 'en') continue;
        const head = buildHead({ key, locale: l.code, messages: M });
        expect(head, `${key}@${l.code}`).toContain(
          `<link rel="canonical" href="${urlFor(key, l.code)}" />`,
        );
      }
    }
  });

  it('gives every route a distinct title', () => {
    const titles = ROUTE_KEYS.map((k) => metaFor(k, M, { locale: 'en', copy: isEnglishTool(k) ? ENGLISH_COPY[k] : undefined }).title);
    expect(new Set(titles).size).toBe(titles.length);
  });
});

describe('hreflang', () => {
  it('lists every locale plus x-default, including the page itself', () => {
    const head = buildHead({ key: 'passport-photo', locale: 'de', messages: M });
    for (const l of LOCALES) {
      expect(head).toContain(`hreflang="${l.code}" href="${urlFor('passport-photo', l.code)}"`);
    }
    expect(head).toContain('hreflang="x-default" href="https://yappykit.com/passport-photo"');
    // Self-reference is mandatory for Google to accept the cluster.
    expect(head).toContain(`hreflang="de" href="${urlFor('passport-photo', 'de')}"`);
  });

  it('is byte-identical across the locales of one route, which is what makes it reciprocal', () => {
    const only = (h: string) => h.split('\n').filter((l) => l.includes('rel="alternate"')).sort().join('\n');
    const a = only(buildHead({ key: 'document-scan', locale: 'en', messages: M }));
    const b = only(buildHead({ key: 'document-scan', locale: 'ja', messages: M }));
    expect(a).toBe(b);
    expect(a).not.toBe('');
  });

  it('emits none for the deliberately single-locale privacy page', () => {
    const head = buildHead({ key: 'privacy', locale: 'en', messages: M });
    expect(head).not.toContain('rel="alternate"');
    expect(head).not.toContain('og:locale:alternate');
  });
});

describe('robots', () => {
  it('marks real pages indexable', () => {
    expect(buildHead({ key: 'home', locale: 'en', messages: M })).toContain(
      '<meta name="robots" content="index, follow, max-image-preview:large" />',
    );
  });

  it('marks the 404 noindex, so soft-404s cannot enter the index', () => {
    const head = buildHead({ key: 'home', locale: 'en', messages: M, noindex: true });
    expect(head).toContain('<meta name="robots" content="noindex, follow" />');
    expect(head).not.toContain('content="index, follow');
  });
});

describe('structured data', () => {
  it('gives a tool page the four rich-result types', () => {
    const types = structuredData('image-compress', 'en', M).map((d: any) => d['@type']);
    expect(types).toEqual(
      expect.arrayContaining(['BreadcrumbList', 'SoftwareApplication', 'FAQPage', 'HowTo']),
    );
  });

  it('gives each page the trail its crumb chips show: home, its category, then itself', () => {
    const trail = (key: Parameters<typeof structuredData>[0]) =>
      (structuredData(key, 'en', M).find((d: any) => d['@type'] === 'BreadcrumbList') as any).itemListElement.map(
        (i: any) => [i.position, i.name, i.item],
      );
    expect(trail('json-viewer')).toEqual([
      [1, 'Home', 'https://yappykit.com/'],
      [2, M.categories.names.data, urlFor(categoryRouteKey('data'), 'en')],
      [3, 'JSON Viewer', 'https://yappykit.com/json-viewer'],
    ]);
    expect(trail(categoryRouteKey('pdf'))).toEqual([
      [1, 'Home', 'https://yappykit.com/'],
      [2, M.categories.names.pdf, urlFor(categoryRouteKey('pdf'), 'en')],
    ]);
    expect(trail('privacy').map((i: any[]) => i[1])).toEqual(['Home', 'Privacy Policy']);
    expect(trail('build/pdf-password').map((i: any[]) => i[1]).slice(0, 2)).toEqual(['Home', 'Build guides']);
    expect(trail('build/pdf-password')).toHaveLength(3);
  });

  it('fills FAQPage from the same messages the visible FAQ renders', () => {
    const faq: any = structuredData('image-compress', 'en', M).find((d: any) => d['@type'] === 'FAQPage');
    expect(faq.mainEntity).toHaveLength(M.tools['image-compress'].content.faqs.length);
    expect(faq.mainEntity[0].name).toBe(M.tools['image-compress'].content.faqs[0]!.q);
  });

  it('numbers HowTo steps from 1', () => {
    const how: any = structuredData('document-scan', 'en', M).find((d: any) => d['@type'] === 'HowTo');
    expect(how.step.map((s: any) => s.position)).toEqual([1, 2, 3, 4]);
  });

  it('lists every tool on the home page', () => {
    const list: any = structuredData('home', 'en', M).find((d: any) => d['@type'] === 'ItemList');
    expect(list.itemListElement).toHaveLength(toolsFor('en').length);
    expect(list.itemListElement.map((i: any) => i.position)).toEqual(
      toolsFor('en').map((_, i) => i + 1),
    );
  });

  it('says who publishes the site, so answer engines can name the source', () => {
    const blocks: any[] = structuredData('home', 'en', M);
    const org = blocks.find((d) => d['@type'] === 'Organization');
    expect(org).toMatchObject({ name: 'YappyKit', url: 'https://yappykit.com/', description: M.common.tagline });
    expect(org.logo).toBe('https://yappykit.com/icon-512.png');
    expect(org.sameAs).toContain('https://github.com/algorisys-oss/yappykit');
    const site = blocks.find((d) => d['@type'] === 'WebSite');
    expect(site.publisher).toEqual({ '@id': org['@id'] });
  });

  it('declares the page language so translated pages are not read as English', () => {
    const site: any = structuredData('home', 'ru', M).find((d: any) => d['@type'] === 'WebSite');
    expect(site.inLanguage).toBe('ru');
  });
});

describe('escaping', () => {
  it('escapes quotes so a title cannot break out of an attribute', () => {
    expect(esc('a "b" & <c>')).toBe('a &quot;b&quot; &amp; &lt;c&gt;');
  });

  it('escapes < in JSON-LD so a string cannot close the script element', () => {
    expect(jsonLd({ a: '</script><img onerror=x>' })).not.toContain('</script>');
    expect(jsonLd({ a: '</script>' })).toContain('\\u003c');
  });

  it('produces JSON-LD that still parses after escaping', () => {
    expect(JSON.parse(jsonLd({ a: '</script>' }))).toEqual({ a: '</script>' });
  });
});

describe('html attributes', () => {
  it('sets lang and ltr for English', () => {
    expect(htmlAttrs('en')).toBe('lang="en" dir="ltr"');
  });

  it('sets rtl for Arabic', () => {
    expect(htmlAttrs('ar')).toBe('lang="ar" dir="rtl"');
  });
});

describe('hreflang never advertises an unpublished locale', () => {
  const shipped = LOCALES.filter((l) => l.code === 'en' || l.code === 'es');

  it('lists only the locales passed in', () => {
    const head = buildHead({ key: 'mouse-test', locale: 'en', messages: M, locales: shipped });
    expect(head).toContain('hreflang="en"');
    expect(head).toContain('hreflang="es"');
    for (const l of LOCALES) {
      if (l.code === 'en' || l.code === 'es') continue;
      expect(head, `${l.code} must not be advertised`).not.toContain(`hreflang="${l.code}"`);
    }
  });

  it('restricts og:locale:alternate to published locales too', () => {
    const head = buildHead({ key: 'mouse-test', locale: 'en', messages: M, locales: shipped });
    expect(head).toContain('og:locale:alternate" content="es_ES"');
    expect(head).not.toContain('og:locale:alternate" content="ja_JP"');
  });
});

describe('category hub pages', () => {
  it('titles and describes each hub from its own category, never from the tool table', () => {
    for (const c of CATEGORIES) {
      const meta = metaFor(categoryRouteKey(c), M, { locale: 'en' });
      expect(meta.title, c).toContain(M.categories.names[c]);
      expect(meta.title, c).not.toContain('{');
      expect(meta.description, c).toContain(String(toolsFor('en', c).length));
      expect(meta.description, c).not.toContain('{');
    }
  });

  it('lists the category\'s tools, and only those, as its structured data', () => {
    const blocks = structuredData(categoryRouteKey('video'), 'en', M) as {
      '@type': string;
      itemListElement?: { name: string }[];
    }[];
    const list = blocks.find((b) => b['@type'] === 'ItemList');
    expect(list).toBeDefined();
    expect(list!.itemListElement!.map((i) => i.name).sort()).toEqual(
      // English-only tools are listed on the English hub too.
      toolsFor('en', 'video').map((k) => toolInfo(k, M).title).sort(),
    );
  });
});

describe('a hub with a single tool', () => {
  it('describes it as one tool, not "all 1 of them", in every language', async () => {
    const { SHIPPED_LOCALES, messagesFor } = await import('../i18n/all-messages');
    const { metaFor } = await import('../i18n/meta');
    const { metaOptions } = await import('./tool-copy');
    const { categoriesFor } = await import('../i18n/routes');
    const singles: string[] = [];
    for (const l of SHIPPED_LOCALES) {
      const m = messagesFor(l.code);
      for (const c of categoriesFor(l.code)) {
        if (toolsFor(l.code, c).length !== 1) continue;
        const key = categoryRouteKey(c);
        singles.push(`${l.code}/${c}`);
        const { description } = metaFor(key, m, metaOptions(key, l.code));
        expect(description, `${l.code}/${c}`).toBe(m.categories.seoDescriptionOne.replace('{category}', m.categories.names[c]));
      }
    }
    expect(singles.length).toBeGreaterThan(0);
  });
});
