/**
 * When each page last really changed, for the sitemap's <lastmod>.
 *
 * Stamping every URL with the build date told search engines that all 1,100
 * pages changed on every release, which teaches them to ignore the field. So a
 * page is dated by the last commit that touched its own files: a tool by its
 * page and (for an English-only tool) its copy, a hub by its newest tool, the
 * home page by the newest tool of all, a content page by its content file.
 *
 * Text that lives in files shared by every tool (the locale bundles, the
 * articles file) does not date any one page: one edit there would redate them
 * all, which is the same lie again. When nothing is known, there is no date.
 */
import { CATEGORIES, categoryFor, isTool, toolsFor, type RouteKey } from '../i18n/routes';

/** Newest date per file from `git log --format=@%cs --name-only` (newest commit first). */
export function newestByPath(log: string): Map<string, string> {
  const dates = new Map<string, string>();
  let date = '';
  for (const line of log.split('\n')) {
    if (line.startsWith('@')) date = line.slice(1).trim();
    else if (line && date && !dates.has(line)) dates.set(line, date);
  }
  return dates;
}

const newest = (values: (string | null | undefined)[]): string | null =>
  values.reduce<string | null>((a, b) => (b && (!a || b > a) ? b : a), null);

function underDir(dates: ReadonlyMap<string, string>, dir: string): string | null {
  let best: string | null = null;
  for (const [file, date] of dates) if (file.startsWith(dir) && (!best || date > best)) best = date;
  return best;
}

function toolDate(key: string, dates: ReadonlyMap<string, string>, routeFiles: Record<string, string>) {
  return newest([
    dates.get(`src/routes/tools/${routeFiles[key] ?? key}.tsx`),
    underDir(dates, `src/catalogue/${key}/`),
  ]);
}

/**
 * The page's date, or null. `routeFiles` maps a tool key to its page module's
 * name under src/routes/tools where the two differ (from the loaders in
 * src/index.tsx).
 */
export function pageDate(
  key: RouteKey,
  dates: ReadonlyMap<string, string>,
  routeFiles: Record<string, string>,
): string | null {
  if (isTool(key)) return toolDate(key, dates, routeFiles);
  const category = categoryFor(key);
  if (category) return newest(toolsFor('en', category).map((k) => toolDate(k, dates, routeFiles)));
  if (key === 'home') {
    return newest(CATEGORIES.flatMap((c) => toolsFor('en', c)).map((k) => toolDate(k, dates, routeFiles)));
  }
  if (key === 'build' || key.startsWith('build/')) {
    return newest([dates.get('src/content/build-guides.ts'), dates.get('src/content/build-guide-meta.ts')]);
  }
  return newest([dates.get(`src/content/${key}.ts`), dates.get(`src/routes/${key}.tsx`)]);
}
