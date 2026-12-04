import { A, useLocation } from '@solidjs/router';
import { For, createMemo } from 'solid-js';
import ToolCard from '../components/ToolCard';
import { useSeo } from '../lib/seo';
import { useI18n } from '../i18n/runtime';
import { toolList } from '../lib/tools';
import { activeCategory, categoryStyle, toolCountText } from '../lib/categories';
import { CATEGORIES, categoryRouteKey } from '../i18n/routes';

/**
 * A category hub: one colour's deck (docs/DESIGN.md). The page opens on a field
 * of the category's colour with its name and count, then every tool in it.
 *
 * One component serves every category, resolving it from the path. Mirrored by
 * categoryPage() in src/prerender/body.ts.
 */
export default function CategoryHub() {
  const { m, locale, path } = useI18n();
  const location = useLocation();
  // The router only mounts this on a hub URL, so the fallback is unreachable in
  // practice; it gives the page a category during a navigation's first frame.
  const category = () => activeCategory(location.pathname) ?? CATEGORIES[0];
  const tools = createMemo(() => toolList(m, locale).filter((t) => t.category === category()));

  useSeo(categoryRouteKey(category()));

  return (
    <main>
      <div class="yk-hub-hero" style={categoryStyle(category())}>
        <div class="mx-auto max-w-[1120px] px-5">
          <nav aria-label={m.common.breadcrumbHome}>
            <ol class="yk-crumbs">
              <li>
                <A href={path('home')}>{m.common.breadcrumbHome}</A>
              </li>
              <li>
                <span aria-current="page">{m.categories.names[category()]}</span>
              </li>
            </ol>
          </nav>
          <div class="flex flex-wrap items-end justify-between gap-6">
            <div>
              <h1 class="yk-display yk-hub-title">{m.categories.names[category()]}</h1>
              <p class="mb-0 mt-2 max-w-[56ch] text-[1.05rem]">{m.categories.intro}</p>
            </div>
            <p class="yk-count m-0 text-[1.6rem]">{toolCountText(m, tools().length)}</p>
          </div>
        </div>
      </div>

      <div class="mx-auto max-w-[1120px] px-5 pb-16 pt-8">
        <div class="yk-cards">
          <For each={tools()}>{(tool) => <ToolCard tool={tool} />}</For>
        </div>
      </div>
    </main>
  );
}
