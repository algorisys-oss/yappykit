/**
 * Per-page title and description, derived from the route key and the active
 * locale's messages.
 *
 * Shared by the prerenderer (which writes them into the static <head>) and by
 * the client (which re-applies them on client-side navigation). One source, so
 * the two cannot disagree — and no route can hardcode the wrong one.
 */
import { categoryFor, isEnglishTool, toolsFor, type RouteKey, type ToolKey } from './routes';
import type { LocaleCode } from './locales';
import type { ToolCopy } from '../catalogue/types';
import type { Messages } from './messages/en';
import { BUILD_GUIDE_META } from '../content/build-guide-meta';
import { fmt } from './format';
import type { BuildGuideTool } from './routes';

export interface PageMeta {
  title: string;
  description: string;
}

export interface MetaOptions {
  /** The page's locale: a hub's tool count depends on it (see toolsFor). */
  locale: LocaleCode;
  /**
   * An English-only tool's own copy. Its strings are not in `m`, and are not
   * looked up here because that would pull every tool's copy into whatever
   * imports this: the tool page and the prerenderer pass it instead.
   */
  copy?: ToolCopy;
}

export function metaFor(key: RouteKey, m: Messages, opts: MetaOptions): PageMeta {
  if (key === 'home') return { title: m.landing.seoTitle, description: m.landing.seoDescription };
  if (key === 'about') return { title: m.about.seoTitle, description: m.about.seoDescription };
  if (key === 'privacy') {
    // The policy is deliberately English-only (see ROUTES.privacy), so its
    // metadata is not part of the translated message set.
    return {
      title: 'Privacy Policy | YappyKit',
      description:
        'How YappyKit handles your data: files are processed in your browser and not uploaded. What third-party advertising and analytics may collect, and your rights.',
    };
  }
  if (key === 'terms') {
    // English-only, like the privacy policy (see ROUTES.terms).
    return {
      title: 'Terms of Use | YappyKit',
      description:
        'The terms for using YappyKit: what the tools do and do not guarantee, your duty to review any output before relying on it, and the limits of our liability.',
    };
  }
  if (key === 'contact') {
    return { title: m.contact.seoTitle, description: m.contact.seoDescription };
  }
  if (key === 'how-it-works') {
    // English-only, like the policy pages: this is long technical writing whose
    // value is its precision (see ROUTES['how-it-works']).
    return {
      title: 'How YappyKit Works: In-Browser File Tools, Explained | YappyKit',
      description:
        'How YappyKit processes files in your browser with WebAssembly instead of uploading them, how to check that in the developer tools, and the limits of local work.',
    };
  }
  if (key === 'build') {
    return {
      title: 'Build Guides: How These Browser Tools Were Made | YappyKit',
      description:
        'Step-by-step accounts of how the tools on this site were built: the engines, the browser APIs, the code, and the mistakes that shaped each one.',
    };
  }
  const category = categoryFor(key);
  if (category) {
    const c = m.categories;
    const params = { category: c.names[category], n: toolsFor(opts.locale, category).length };
    // "All 1 of them" reads wrong in every language, so one tool has its own wording.
    const description = params.n === 1 ? c.seoDescriptionOne : c.seoDescription;
    return { title: fmt(c.seoTitle, params), description: fmt(description, params) };
  }
  if (key.startsWith('build/')) {
    const guide = BUILD_GUIDE_META[key.slice('build/'.length) as BuildGuideTool];
    return { title: guide.seoTitle, description: guide.seoDescription };
  }
  if (isEnglishTool(key)) {
    if (!opts.copy) throw new Error(`metaFor("${key}") needs the tool's copy: it is English-only.`);
    return { title: opts.copy.seoTitle, description: opts.copy.seoDescription };
  }
  const t = m.tools[key as ToolKey];
  return { title: t.seoTitle, description: t.seoDescription };
}
