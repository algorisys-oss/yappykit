import { A } from '@solidjs/router';
import { For, Show, createMemo, onMount, createSignal } from 'solid-js';
import Board from '../components/Board';
import ToolCard from '../components/ToolCard';
import Yappy from '../components/Yappy';
import { PoweredBy, SponsorGrid } from '../components/Sponsors';
import { useSeo } from '../lib/seo';
import { useI18n } from '../i18n/runtime';
import { toolList, type Tool } from '../lib/tools';
import { categoriesFor, categoryRouteKey } from '../i18n/routes';
import { categoryLabel, categoryStyle, toolCountText } from '../lib/categories';
import { recent, starred } from '../lib/hand';
import { VISITORS_30D, roundDown, showsVisitors } from '../lib/visitors';

/**
 * Home: the board (docs/DESIGN.md, "Game Night").
 *
 * BUDGET RULE: NO component library here. Solid + the router is the entire JS
 * cost (`npm run budget` gates it at 100 KB gz). Colours are tokens only.
 *
 * Order: the page's h1 in one slim line (the words people search for), the
 * board with START in the middle, then your hand, every deck, the house rules
 * and the sister product. The board is the first thing that does something.
 *
 * Mirrored by landing() in src/prerender/body.ts, minus your hand, which lives
 * in this browser's storage and so cannot be known at build time.
 */

const YAPPYDRAW_URL = 'https://yappydraw.com';

export default function Landing() {
  const { m, fmt, locale, path } = useI18n();
  const l = m.landing;
  useSeo('home');
  const tools = createMemo(() => toolList(m, locale));
  const byKey = createMemo(() => new Map(tools().map((t) => [t.key, t])));

  // Stars and recents come from localStorage, so they are shown only after
  // mount: the prerendered page and the first client frame then agree.
  const [mounted, setMounted] = createSignal(false);
  onMount(() => setMounted(true));
  const hand = createMemo(() => {
    const keys = [...starred(), ...recent().filter((k) => !starred().includes(k))];
    return keys.map((k) => byKey().get(k)).filter((t): t is Tool => t !== undefined);
  });

  return (
    <main class="mx-auto max-w-[1120px] px-5 pb-10">
      <div class="flex flex-wrap items-baseline gap-x-3 gap-y-1 pb-4 pt-5">
        <h1 class="yk-display m-0 text-[1.35rem] text-edge sm:text-[1.6rem]">{l.h1}</h1>
        <span class="text-sm font-semibold text-muted">{toolCountText(m, tools().length)}</span>
        <Show when={showsVisitors()}>
          <span class="text-sm text-muted">
            · {fmt(l.visitors, { n: new Intl.NumberFormat(locale).format(roundDown(VISITORS_30D)) })}
          </span>
        </Show>
        <PoweredBy />
      </div>

      <Board />

      <section id="your-hand" class="pt-12" aria-labelledby="hand-h">
        <h2 id="hand-h" class="yk-display yk-h2">{l.handTitle}</h2>
        <p class="yk-lede">{l.handSub}</p>
        <Show
          when={mounted() && hand().length > 0}
          fallback={
            <div class="yk-empty">
              <Yappy class="h-[74px] w-16 shrink-0" />
              <p class="m-0">{l.handEmpty}</p>
            </div>
          }
        >
          <div class="yk-hand">
            <For each={hand()}>{(t) => <ToolCard tool={t} />}</For>
          </div>
        </Show>
      </section>

      {/* Below the board and the reader's own tools, never inside them. */}
      <SponsorGrid />

      <section class="pt-10" aria-labelledby="decks-h">
        <h2 id="decks-h" class="yk-display yk-h2">{l.decksTitle}</h2>
        <p class="yk-lede">{l.decksSub}</p>
        <For each={categoriesFor(locale)}>
          {(c) => {
            const deck = () => tools().filter((t) => t.category === c);
            return (
              <div class="yk-deck" style={categoryStyle(c)}>
                <div class="yk-deck-head">
                  <A href={path(categoryRouteKey(c))} class="yk-chip">
                    {categoryLabel(m, c)}
                  </A>
                  <span class="text-sm text-muted">{toolCountText(m, deck().length)}</span>
                  <A href={path(categoryRouteKey(c))} class="ms-auto text-sm font-bold text-fg">
                    {l.openDeck} <span aria-hidden="true">→</span>
                  </A>
                </div>
                <div class="yk-cards">
                  <For each={deck().slice(0, 4)}>{(t) => <ToolCard tool={t} />}</For>
                </div>
              </div>
            );
          }}
        </For>
      </section>

      <section class="pt-14" aria-labelledby="rules-h">
        <div class="yk-rules">
          <div>
            <h2 id="rules-h" class="yk-display yk-h2">{l.rulesTitle}</h2>
            <p>
              <strong>{l.checkLabel}</strong> {l.checkBody}
            </p>
            <p class="mt-3">
              <A href="/how-it-works" class="font-bold underline">
                {m.common.footerHowItWorks} →
              </A>
            </p>
          </div>
          <ol>
            <For each={l.valueProps}>
              {(v) => (
                <li>
                  <b>{v.title}</b>
                  <span class="text-sm opacity-90">{v.body}</span>
                </li>
              )}
            </For>
          </ol>
        </div>
      </section>

      {/* Sister product: a genuine cross-link between our own properties. */}
      <section class="pt-14">
        <h2 class="yk-display m-0 text-[1.6rem]">{l.sisterHeading}</h2>
        <p class="mt-2 max-w-2xl text-muted">{l.sisterBody}</p>
        <ul class="mt-3 max-w-2xl list-disc space-y-1 ps-5 text-sm text-muted">
          <For each={l.sisterFeatures}>{(f) => <li>{f}</li>}</For>
        </ul>
        <a href={YAPPYDRAW_URL} target="_blank" rel="noopener" class="yk-cta yk-cta-ghost mt-5 text-sm">
          {l.sisterCta}
          <span aria-hidden="true">↗</span>
          <span class="sr-only">{l.sisterNewWindow}</span>
        </a>
      </section>
    </main>
  );
}
