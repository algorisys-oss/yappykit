import { A, useLocation } from '@solidjs/router';
import Yappy from './Yappy';
import ThemeToggle from './ThemeToggle';
import HeaderSearch from './HeaderSearch';
import CategoryNav from './CategoryNav';
import { useI18n } from '../i18n/runtime';

/**
 * Global app header. Plain Solid + router links — no component-library JS, so
 * it's safe on the landing route's budget. Rendered by the root layout, so it
 * appears on every page: brand, global search, theme toggle, and a row of links
 * to the category hubs.
 *
 * The top row is a FIXED height and does not wrap. It used to be `flex-wrap`
 * with the search sized by its own content, and a flex item will not shrink
 * below its intrinsic width unless told to: the intrinsic width of an
 * `<input type="search">` is a UA default, and Chrome's is wider than Firefox's,
 * so the same viewport wrapped the row onto two lines in one browser and not the
 * other. `min-w-0` plus a fixed height makes the header the same size in every
 * engine.
 */
export default function Header() {
  const { m, path } = useI18n();
  const location = useLocation();
  return (
    <header class="sticky top-0 z-20 border-b-2 border-line bg-bg">
      <div class="mx-auto flex h-14 max-w-[1120px] items-center gap-3 px-5">
        <A href={path('home')} class="flex shrink-0 items-center gap-2 no-underline" aria-label="YappyKit">
          <Yappy class="h-10 w-9" />
          <span class="yk-brand hidden sm:inline">YappyKit</span>
          <span class="hidden max-w-[20rem] text-xs leading-tight text-muted xl:inline-block">{m.common.tagline}</span>
        </A>

        <div class="min-w-0 flex-1">
          <HeaderSearch />
        </div>

        <div class="flex shrink-0 items-center gap-2">
          <span class="hidden rounded-full border-2 border-line bg-[var(--yk-cat-data)] px-3 py-1 text-xs font-bold text-[var(--yk-cat-data-ink)] lg:inline-block">
            {m.common.headerNoUploads}
          </span>
          <ThemeToggle />
        </div>
      </div>

      <CategoryNav pathname={location.pathname} />
    </header>
  );
}
