/**
 * The category navigation, as the header needs it — one entry per category, in
 * the active locale, with the hub URL already resolved.
 *
 * Labels are the same short strings the landing page's filter pills use, so a
 * returning visitor sees the same six words in both places and does not have to
 * learn a second vocabulary.
 */
import {
  categoriesFor,
  categoryFor,
  isTool,
  toolCategory,
  categoryRouteKey,
  pathFor,
  resolveRoute,
  type Category,
  type RouteKey,
} from '../i18n/routes';
import type { LocaleCode } from '../i18n/locales';
import type { Messages } from '../i18n/messages/en';

export interface CategoryLink {
  category: Category;
  href: string;
  label: string;
}

export function categoryLabel(m: Messages, category: Category): string {
  const l = m.landing;
  const labels: Record<Category, string> = {
    image: l.categoryImage,
    pdf: l.categoryPdf,
    video: l.categoryVideo,
    data: l.categoryData,
    developer: l.categoryDeveloper,
    text: l.categoryText,
    design: l.categoryDesign,
    files: l.categoryFiles,
    utilities: l.categoryUtilities,
    business: l.categoryBusiness,
    social: l.categorySocial,
    security: l.categorySecurity,
    device: l.categoryDevice,
  };
  return labels[category];
}

/** A 24×24 line glyph per category, drawn with currentColor (stroke paths). */
export const CATEGORY_GLYPHS: Record<Category, string> = {
  image: 'M4 6h16v12H4z M4 15l5-5 4 4 3-3 4 4',
  pdf: 'M7 3h7l5 5v13H7z M10 13h6M10 17h6',
  video: 'M4 6h12v12H4z M16 10l4-2v8l-4-2',
  data: 'M4 5h16v14H4z M4 10h16M4 15h16M10 5v14',
  developer: 'M8 7l-5 5 5 5M16 7l5 5-5 5',
  text: 'M5 6h14M12 6v13M8 19h8',
  design: 'M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.5-2-1-2 0-3 2-3h2a3 3 0 0 0 3-3 9 9 0 0 0-8.5-10z',
  files: 'M3 7h7l2 2h9v10H3z',
  utilities: 'M12 7v5l3 2 M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',
  business: 'M4 8h16v11H4z M9 8V5h6v3',
  social: 'M4 5h16v11H9l-5 4z',
  security: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z',
  device: 'M7 3h10v18H7z M11 18h2',
};

/**
 * Where each board square sits on the 5×4 desktop grid, in track order: along
 * the top, down the right, back along the bottom, up the left. `side` says
 * which edge the square is on, so its colour band can face the centre.
 */
export const BOARD_SLOTS: readonly { c: number; r: number; side: 'top' | 'right' | 'bottom' | 'left' }[] = [
  ...[1, 2, 3, 4, 5].map((c) => ({ c, r: 1, side: 'top' as const })),
  { c: 5, r: 2, side: 'right' },
  { c: 5, r: 3, side: 'right' },
  ...[5, 4, 3, 2, 1].map((c) => ({ c, r: 4, side: 'bottom' as const })),
  { c: 1, r: 3, side: 'left' },
  { c: 1, r: 2, side: 'left' },
];

/** "1 tool" / "12 tools", in the page's language. */
export function toolCountText(m: Messages, n: number): string {
  return n === 1 ? m.landing.toolsCountOne : m.landing.toolsCount.replace('{n}', String(n));
}

/** The style that paints an element, and its children, in a category's colours. */
export function categoryStyle(category: Category): string {
  return `--cat:var(--yk-cat-${category});--cat-ink:var(--yk-cat-${category}-ink)`;
}

/** Only the categories with tools in this locale: an empty hub is never linked. */
export function categoryLinks(m: Messages, locale: LocaleCode): CategoryLink[] {
  return categoriesFor(locale).map((category) => ({
    category,
    href: pathFor(categoryRouteKey(category), locale),
    label: categoryLabel(m, category),
  }));
}

/**
 * The section a route belongs to: the hub itself, or the hub of the tool on it.
 * Null on the home page and everywhere else, which leaves the nav with no item
 * marked rather than an arbitrary one.
 *
 * Both the rendered nav and the prerendered one call this. They must agree:
 * when the prerenderer had its own rule, it marked the hubs and not the tool
 * pages, so a tool page arrived with nothing marked and the highlight appeared
 * only once the bundle ran.
 */
export function sectionFor(key: RouteKey): Category | null {
  return categoryFor(key) ?? (isTool(key) ? toolCategory(key) : null);
}

/** `sectionFor`, addressed by URL. */
export function activeCategory(pathname: string): Category | null {
  const hit = resolveRoute(pathname);
  return hit ? sectionFor(hit.key) : null;
}
