/**
 * One shape for any tool's page copy, for the prerenderer.
 *
 * A translated tool's copy is in the locale bundle and its article in
 * content/articles (English pages only); an English-only tool carries both in
 * its own copy module. The head and body builders render from this, so they do
 * not have to know which kind of tool they are looking at.
 *
 * Prerender only: it imports every English-only tool's copy (../catalogue/copy).
 */
import type { LocaleCode } from '../i18n/locales';
import { DEFAULT_LOCALE } from '../i18n/locales';
import { isEnglishTool, type AnyToolKey, type RouteKey } from '../i18n/routes';
import type { Messages } from '../i18n/messages/en';
import type { MetaOptions } from '../i18n/meta';
import type { ToolCopy } from '../catalogue/types';
import type { ToolArticle } from '../content/articles';
import { ENGLISH_COPY } from '../catalogue/copy';
import { ARTICLES } from '../content/articles';
import { toolInfo } from '../lib/tools';

export interface PageCopy extends Omit<ToolCopy, 'article'> {
  title: string;
  blurb: string;
  article?: ToolArticle;
}

export function pageCopy(key: AnyToolKey, m: Messages, locale: LocaleCode): PageCopy {
  const { title, blurb } = toolInfo(key, m);
  if (isEnglishTool(key)) return { ...ENGLISH_COPY[key], title, blurb };
  const t = m.tools[key];
  return {
    title,
    blurb,
    seoTitle: t.seoTitle,
    seoDescription: t.seoDescription,
    heroTitle: t.heroTitle,
    heroNote: t.heroNote,
    content: t.content,
    article: locale === DEFAULT_LOCALE ? ARTICLES[key] : undefined,
  };
}

/** The options metaFor needs for any route, with an English-only tool's copy. */
export function metaOptions(key: RouteKey, locale: LocaleCode): MetaOptions {
  return { locale, copy: isEnglishTool(key) ? ENGLISH_COPY[key] : undefined };
}
