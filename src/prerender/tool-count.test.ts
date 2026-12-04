import { describe, it, expect } from 'vitest';
import { buildBody } from './body';
import { LOCALES } from '../i18n/locales';
import { TOOL_KEYS, categoryRouteKey, toolsFor, type Category } from '../i18n/routes';
import en from '../i18n/messages/en';
import de from '../i18n/messages/de';

const shipped = LOCALES.filter((l) => l.code === 'en' || l.code === 'de');

/**
 * The landing page states how many tools there are.
 *
 * A number typed into the copy is right on the day it is written and wrong the
 * next time a tool ships, and nobody notices because nothing fails. So it is
 * counted from the route table, and this is the test that stops anyone quietly
 * replacing the count with a literal.
 */
describe('the tool count on the landing page', () => {
  const home = (locale: 'en' | 'de') =>
    buildBody({ key: 'home', locale, messages: locale === 'en' ? en : de, locales: shipped });

  it('states the number of tools that actually exist', () => {
    // English pages also list the English-only tools (src/catalogue).
    expect(home('en')).toContain(`${toolsFor('en').length} tools`);
  });

  it('adds up to the counts on the board, so the headline is checkable', () => {
    // Each board space states its own deck's size; the headline is their sum,
    // and each hub renders exactly as many cards as its space claims.
    const spaces = [...home('en').matchAll(/data-cat="(\w+)"><span class="yk-space-band">(\d+) tools?</g)];
    const sum = spaces.reduce((n, s) => n + Number(s[2]), 0);
    expect(sum).toBe(toolsFor('en').length);
    for (const [, cat, n] of spaces) {
      const hub = buildBody({ key: categoryRouteKey(cat as Category), locale: 'en', messages: en, locales: shipped });
      expect((hub.match(/class="yk-card"/g) ?? []).length, cat).toBe(Number(n));
    }
  });

  it('reads the count in the visitor’s language, not just English', () => {
    // A German page lists, and counts, only the tools it can show in German.
    expect(home('de')).toContain(`${TOOL_KEYS.length} Werkzeuge`);
  });

  it('never renders an unsubstituted token', () => {
    for (const locale of ['en', 'de'] as const) {
      expect(home(locale), locale).not.toContain('{n}');
    }
  });
});
