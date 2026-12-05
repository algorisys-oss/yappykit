import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { ENGLISH_TOOLS } from './registry';
import { ENGLISH_COPY } from './copy';
import {
  CATEGORIES,
  ROUTES,
  TOOL_KEYS,
  allPaths,
  alternatesFor,
  categoryRouteKey,
  pathFor,
  relatedFor,
  resolveRoute,
  toolsFor,
} from '../i18n/routes';
import { LOCALES } from '../i18n/locales';
import { metaFor } from '../i18n/meta';
import { toolList } from '../lib/tools';
import { capabilitiesFor } from '../lib/tool-capabilities';
import { buildBody } from '../prerender/body';
import { buildHead, esc } from '../prerender/head';
import { buildSitemap, buildLlms } from '../prerender/render';
import en from '../i18n/messages/en';
import es from '../i18n/messages/es';

/**
 * English-only tools: the second kind of tool, whose strings live with the tool
 * instead of in the 12 locale bundles (docs/14). Each one must be a first-class
 * page in English and must not exist at all anywhere else.
 */

const KEYS = ENGLISH_TOOLS.map((t) => t.key);
const shipped = LOCALES.filter((l) => l.code === 'en' || l.code === 'es');

describe('the English-only registry', () => {
  it('declares each tool once, with a key no translated tool uses', () => {
    expect(new Set(KEYS).size).toBe(KEYS.length);
    for (const k of KEYS) expect(TOOL_KEYS as readonly string[]).not.toContain(k);
  });

  it('files every tool under a real category and links only to real tools', () => {
    for (const t of ENGLISH_TOOLS) {
      expect(CATEGORIES).toContain(t.category);
      expect(t.title.length, t.key).toBeGreaterThan(0);
      expect(t.blurb.length, t.key).toBeGreaterThan(0);
      expect(t.tags.length, t.key).toBeGreaterThan(0);
      for (const r of t.related) expect(ROUTES[r], `${t.key} → ${r}`).toBeDefined();
    }
  });

  it('gives every tool real copy: an FAQ, an article and search snippets that fit', () => {
    for (const k of KEYS) {
      const c = ENGLISH_COPY[k];
      expect(c.content.faqs.length, k).toBeGreaterThanOrEqual(3);
      expect(c.content.steps.length, k).toBeGreaterThanOrEqual(3);
      expect(c.article.paragraphs.length, k).toBeGreaterThanOrEqual(4);
      expect(c.article.paragraphs.join(' ').split(/\s+/).length, k).toBeGreaterThan(300);
      // What a results page shows before cutting; see src/prerender/seo-lengths.test.ts.
      expect(c.seoTitle.length, k).toBeLessThanOrEqual(65);
      expect(c.seoDescription.length, k).toBeGreaterThan(80);
      expect(c.seoDescription.length, k).toBeLessThanOrEqual(160);
      expect(JSON.stringify(c), `${k} uses an em-dash`).not.toContain('—');
    }
  });
});

describe('wiring every English-only tool', () => {
  // The page loader and the card illustration live in .tsx modules no unit test
  // imports, so their tables are read as source: a tool missing from either
  // would otherwise only show up as a blank route or a bare card.
  const source = (p: string) => readFileSync(new URL(p, import.meta.url), 'utf8');
  const entry = (key: string) => new RegExp(`(^|\\s)('${key}'|${key}): `, 'm');

  it('serves each one at its own slug, and only in English', () => {
    for (const t of ENGLISH_TOOLS) {
      expect(resolveRoute(`/${t.slug}`), t.key).toEqual({ key: t.key, locale: 'en' });
      expect(resolveRoute(`/es/${t.slug}`), t.key).toBeNull();
    }
  });

  it('gives each one a page loader and a card illustration', () => {
    const loaders = source('../index.tsx');
    const previews = source('../routes/tool-previews.tsx');
    for (const k of KEYS) {
      expect(loaders, `${k} has no loader in index.tsx`).toMatch(entry(k));
      expect(previews, `${k} has no preview in tool-previews.tsx`).toMatch(entry(k));
    }
  });

  it('lists each one’s related tools on its page', () => {
    for (const t of ENGLISH_TOOLS) expect(relatedFor(t.key), t.key).toEqual([...t.related]);
  });
});

describe('routing an English-only tool', () => {
  it('serves it at one English URL, and nowhere under a locale prefix', () => {
    expect(pathFor('pdf-to-text', 'en')).toBe('/pdf-to-text');
    expect(pathFor('pdf-to-text', 'es')).toBe('/pdf-to-text');
    expect(resolveRoute('/pdf-to-text')).toEqual({ key: 'pdf-to-text', locale: 'en' });
    expect(resolveRoute('/es/pdf-to-text')).toBeNull();
  });

  it('claims no translations, so no hreflang cluster', () => {
    expect(ROUTES['pdf-to-text'].localized).toBe(false);
    expect(alternatesFor('pdf-to-text')).toEqual([]);
  });

  it('is published once, and listed in the sitemap once at tool priority', () => {
    expect(allPaths().filter((p) => p.key === 'pdf-to-text')).toHaveLength(1);
    const sitemap = buildSitemap(() => '2026-12-04');
    const rows = sitemap.split('<url>').filter((r) => r.includes('/pdf-to-text<'));
    expect(rows).toHaveLength(1);
    expect(rows[0]).toContain('<priority>0.9</priority>');
  });
});

describe('listing English-only tools', () => {
  it('shows them to English visitors and hides them from every other locale', () => {
    expect(toolsFor('en', 'pdf')).toContain('pdf-to-text');
    expect(toolsFor('es', 'pdf')).not.toContain('pdf-to-text');
    expect(toolList(en, 'en').map((t) => t.key)).toContain('pdf-to-text');
    expect(toolList(es, 'es').map((t) => t.key)).not.toContain('pdf-to-text');
  });

  it('carries the category on the tool, for the filters', () => {
    const tool = toolList(en, 'en').find((t) => t.key === 'pdf-to-text');
    expect(tool?.category).toBe('pdf');
    expect(tool?.href).toBe('/pdf-to-text');
  });

  it('counts them in the English hub description only', () => {
    const hub = categoryRouteKey('pdf');
    const enCount = toolsFor('en', 'pdf').length;
    const enOnly = ENGLISH_TOOLS.filter((t) => t.category === 'pdf').length;
    expect(metaFor(hub, en, { locale: 'en' }).description).toContain(` ${enCount} `);
    expect(metaFor(hub, es, { locale: 'es' }).description).toContain(` ${enCount - enOnly} `);
  });

  it('lists them in llms.txt', () => {
    expect(buildLlms()).toContain('/pdf-to-text');
  });
});

describe('an English-only tool page', () => {
  const copy = ENGLISH_COPY['pdf-to-text'];

  it('takes its title and description from the tool’s own copy', () => {
    expect(metaFor('pdf-to-text', en, { locale: 'en', copy })).toEqual({
      title: copy.seoTitle,
      description: copy.seoDescription,
    });
  });

  it('refuses to guess when the copy is missing, rather than rendering an empty title', () => {
    expect(() => metaFor('pdf-to-text', en, { locale: 'en' })).toThrow(/pdf-to-text/);
  });

  it('prerenders the hero, the FAQ and the article', () => {
    const html = buildBody({ key: 'pdf-to-text', locale: 'en', messages: en, locales: shipped });
    expect(html).toContain(copy.heroTitle);
    expect(html).toContain(esc(copy.content.faqs[0]!.q));
    expect(html).toContain(copy.article.heading);
  });

  it('prerenders a head with its own canonical and the tool’s structured data', () => {
    const head = buildHead({ key: 'pdf-to-text', locale: 'en', messages: en, locales: shipped });
    expect(head).toContain('<link rel="canonical" href="https://yappykit.com/pdf-to-text" />');
    expect(head).toContain('"@type":"SoftwareApplication"');
    expect(head).toContain('"@type":"FAQPage"');
    expect(head).not.toContain('hreflang');
  });

  it('sends the language switcher to each language’s home page, not back to itself', () => {
    const html = buildBody({ key: 'pdf-to-text', locale: 'en', messages: en, locales: shipped });
    const spanish = html.match(/<a href="([^"]*)"[^>]*hreflang="es"/)?.[1];
    expect(spanish).toBe('/es');
  });

  it('declares what it needs from the browser', () => {
    expect(capabilitiesFor('pdf-to-text')).toEqual(
      ENGLISH_TOOLS.find((t) => t.key === 'pdf-to-text')!.capabilities,
    );
  });
});
