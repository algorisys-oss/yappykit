/**
 * The shape of an English-only tool (docs/14).
 *
 * The translated tools keep their strings in the 12 locale bundles. These keep
 * them with the tool, in two parts with two different costs:
 *
 *   - EnglishToolDef: the few words every listing needs (title, blurb, search
 *     tags, category). Small, and imported eagerly by the landing page, the
 *     hubs and the header search.
 *   - ToolCopy: the long copy only the tool's own page needs (the how-to, FAQ
 *     and article). Imported by that page's lazy chunk and by the prerenderer,
 *     never by a listing, so five hundred tools' worth of FAQs never reach the
 *     landing bundle.
 */
import type { CapabilitySpec } from '@core/capability';
import type { Category } from '../i18n/routes';
import type { ToolArticle } from '../content/articles';

export interface EnglishToolDef {
  key: string;
  /** The URL slug. English-only tools have one URL, at the site root. */
  slug: string;
  category: Category;
  title: string;
  blurb: string;
  /** The words people search for that the title does not contain. */
  tags: readonly string[];
  capabilities: CapabilitySpec;
  /**
   * Tools linked from this one's page: translated or English-only keys. Typed
   * as strings because the English keys are derived from this very list;
   * registry.test.ts checks each one is a real tool.
   */
  related: readonly string[];
}

export interface ToolFaq {
  q: string;
  a: string;
}

export interface ToolCopy {
  seoTitle: string;
  seoDescription: string;
  heroTitle: string;
  heroNote: string;
  content: {
    howItWorks: string[];
    steps: string[];
    tips: string[];
    faqs: ToolFaq[];
  };
  article: ToolArticle;
}
