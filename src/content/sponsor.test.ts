import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import {
  HEADLINE,
  SPONSORS,
  gridViews,
  headlineView,
  isValidSponsor,
  sponsorHref,
  sponsorRel,
  toolSponsorView,
  type Sponsor,
} from './sponsor';
import { buildBody } from '../prerender/body';
import en from '../i18n/messages/en';
import es from '../i18n/messages/es';
import { LOCALES } from '../i18n/locales';
import { TOOL_KEYS } from '../i18n/routes';
import { ENGLISH_TOOLS } from '../catalogue/registry';

const shipped = LOCALES.filter((l) => l.code === 'en' || l.code === 'es');
const acme: Sponsor = { name: 'Acme Logs', line: 'Search your logs in seconds.', url: 'https://acme.example/start' };
const bolt: Sponsor = { name: 'Bolt CI', line: 'Builds in a minute.', url: 'https://bolt.example/?utm_source=partner' };

describe('sponsor links', () => {
  it('carry our UTM tags, naming the slot, without overriding the sponsor’s own', () => {
    const a = new URL(sponsorHref(acme, 'tool'));
    expect(a.pathname).toBe('/start');
    expect(Object.fromEntries(a.searchParams)).toEqual({ utm_source: 'yappykit', utm_medium: 'sponsor', utm_campaign: 'tool' });
    const b = new URL(sponsorHref(bolt, 'homepage'));
    expect(b.searchParams.get('utm_source')).toBe('partner');
    expect(b.searchParams.get('utm_campaign')).toBe('homepage');
  });

  it('are refused, falling back to the invitation, when they could misbehave', () => {
    for (const bad of [
      { ...acme, url: 'javascript:alert(1)' },
      { ...acme, url: 'http://acme.example' },
      { ...acme, url: 'not a url' },
      { ...acme, name: '  ' },
      { ...acme, logo: 'https://tracker.example/pixel.gif' },
    ]) {
      expect(isValidSponsor(bad), JSON.stringify(bad)).toBe(false);
      expect(toolSponsorView(en, 'base64', '/contact', [bad]).external).toBe(false);
      expect(headlineView(en, bad)).toBeNull();
    }
    expect(isValidSponsor({ ...acme, logo: '/sponsors/acme.png' })).toBe(true);
  });

  it('are what ships: every configured sponsor is valid', () => {
    for (const s of SPONSORS) expect(isValidSponsor(s), s.name).toBe(true);
    if (HEADLINE) expect(isValidSponsor(HEADLINE)).toBe(true);
  });

  it('include Algorisys Technologies, linking to its site', () => {
    const algorisys = SPONSORS.find((s) => s.name === 'Algorisys Technologies');
    expect(algorisys?.url).toBe('https://www.algorisys.com/');
    // Self-hosted, and actually there: a missing file would be a broken image on every tool page.
    expect(algorisys?.logo).toBe('/sponsors/algorisys.png');
    expect(existsSync(`public${algorisys!.logo}`)).toBe(true);
    expect(new URL(gridViews(en, '/contact')[0]!.href).hostname).toBe('www.algorisys.com');
  });
});

describe('the tool-page card', () => {
  it('invites sponsors to the Contact page while there are none', () => {
    const v = toolSponsorView(en, 'base64', '/contact', []);
    expect(v).toMatchObject({ title: 'Sponsor this spot', cta: 'Get in touch', href: '/contact', external: false });
    expect(sponsorRel(v)).toBeUndefined();
  });

  it('shows one sponsor per page, the same one every time, spread across sponsors', () => {
    const list = [acme, bolt];
    const v = toolSponsorView(en, 'base64', '/contact', list);
    expect(v.external).toBe(true);
    expect(sponsorRel(v)).toBe('sponsored external noopener');
    expect(toolSponsorView(en, 'base64', '/contact', list)).toEqual(v);
    // Across every real tool, each of three sponsors gets a fair share.
    const keys = [...TOOL_KEYS, ...ENGLISH_TOOLS.map((t) => t.key)];
    const three = [acme, bolt, { ...acme, name: 'Cask DB' }];
    const counts = new Map<string, number>();
    for (const k of keys) {
      const t = toolSponsorView(en, k, '/c', three).title;
      counts.set(t, (counts.get(t) ?? 0) + 1);
    }
    for (const s of three) expect(counts.get(s.name) ?? 0, s.name).toBeGreaterThan(keys.length / 6);
  });

  it('speaks the page language', () => {
    expect(toolSponsorView(es, 'base64', '/es/contacto', [])).toMatchObject({ title: 'Patrocina este espacio', href: '/es/contacto' });
  });

  it('sits between the article and the FAQ in the static page, once', () => {
    for (const key of ['image-compress', 'http-status'] as const) {
      const html = buildBody({ key, locale: 'en', messages: en, locales: shipped });
      const card = html.indexOf('data-sponsor');
      expect(card, key).toBeGreaterThan(-1);
      expect(html.lastIndexOf('<article', card), key).toBeGreaterThan(-1);
      expect(html.indexOf('Frequently asked questions'), key).toBeGreaterThan(card);
      expect(html.match(/data-sponsor\b/g), key).toHaveLength(1);
    }
  });
});

describe('the home page slots', () => {
  it('list every sponsor, then the invitation tile', () => {
    const tiles = gridViews(en, '/contact', [acme, bolt]);
    expect(tiles.map((t) => t.title)).toEqual(['Acme Logs', 'Bolt CI', 'Sponsor this spot']);
    expect(new URL(tiles[0]!.href).searchParams.get('utm_campaign')).toBe('homepage');
  });

  it('show the "Powered by" line only when a headline sponsor is set', () => {
    expect(headlineView(en, null)).toBeNull();
    expect(new URL(headlineView(en, acme)!.href).searchParams.get('utm_campaign')).toBe('powered_by');
  });

  it('put the grid below the board in the static home page', () => {
    const html = buildBody({ key: 'home', locale: 'en', messages: en, locales: shipped });
    const grid = html.indexOf('data-sponsor-grid');
    expect(grid).toBeGreaterThan(html.indexOf('id="your-hand"'));
    expect(grid).toBeLessThan(html.indexOf('id="decks-h"'));
    expect(html).toContain('Sponsored by');
    expect(html.includes('data-sponsor-headline')).toBe(HEADLINE !== null);
  });
});
