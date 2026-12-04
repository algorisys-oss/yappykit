/**
 * The tool catalogue as the UI needs it — one entry per tool, in the active
 * locale, with the href already resolved.
 *
 * Titles, blurbs and search tags live in the locale message bundles (so they
 * translate), and the URL comes from the route table (so it is correct per
 * locale). This module just joins the two.
 *
 * `tags` are the words people actually search for — synonyms, formats,
 * use-cases — so the header search finds a tool even when the query matches
 * nothing in its title ("exif", "kb", "whatsapp", "excel diff", "visa").
 */
import {
  isEnglishTool,
  pathFor,
  toolCategory,
  toolsFor,
  type AnyToolKey,
  type Category,
} from '../i18n/routes';
import { ENGLISH_TOOLS } from '../catalogue/registry';
import type { LocaleCode } from '../i18n/locales';
import type { Messages } from '../i18n/messages/en';
import { isBeta } from './tool-status';

export interface Tool {
  key: AnyToolKey;
  category: Category;
  href: string;
  title: string;
  blurb: string;
  tags: string[];
  /** Live but not yet thoroughly tested; see ./tool-status. */
  beta: boolean;
}

/**
 * The words a listing shows for a tool: from the locale bundle for a translated
 * tool, from the registry for an English-only one.
 */
export function toolInfo(key: AnyToolKey, m: Messages): { title: string; blurb: string; tags: readonly string[] } {
  if (isEnglishTool(key)) return ENGLISH_TOOLS.find((t) => t.key === key)!;
  return m.tools[key];
}

/** Every tool a page in `locale` lists; English-only tools on English pages only. */
export function toolList(m: Messages, locale: LocaleCode): Tool[] {
  return toolsFor(locale).map((key) => {
    const info = toolInfo(key, m);
    return {
      key,
      category: toolCategory(key),
      href: pathFor(key, locale),
      title: info.title,
      blurb: info.blurb,
      tags: [...info.tags],
      beta: isBeta(key),
    };
  });
}

/** Match a tool against a query across title, blurb and tags (all terms must hit). */
export function matchesQuery(tool: Tool, q: string): boolean {
  if (!q) return true;
  const needle = q.toLowerCase().trim();
  const hay = `${tool.title} ${tool.blurb} ${tool.tags.join(' ')}`.toLowerCase();
  return needle.split(/\s+/).every((term) => hay.includes(term));
}

/** Tools matching a query, capped for the header dropdown. */
export function searchTools(tools: Tool[], q: string, limit = 6): Tool[] {
  if (!q.trim()) return [];
  return tools.filter((t) => matchesQuery(t, q)).slice(0, limit);
}
