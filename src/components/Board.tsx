import { A } from '@solidjs/router';
import { For, Index, Show, createMemo, createSignal, onCleanup, onMount } from 'solid-js';
import { useI18n } from '../i18n/runtime';
import { categoriesFor, categoryRouteKey, toolCategory, toolsFor, type AnyToolKey, type Category } from '../i18n/routes';
import { BOARD_SLOTS, CATEGORY_GLYPHS, categoryLabel, categoryStyle, toolCountText } from '../lib/categories';
import { sniff, toolsForKind } from '../lib/file-fit';
import { holdFile } from '../lib/handoff';
import { recent, starred } from '../lib/hand';
import { toolList } from '../lib/tools';
import ToolCard from './ToolCard';
import Yappy from './Yappy';

/**
 * The home page's board (docs/DESIGN.md): the category spaces run round the
 * edge as a track, and the centre is START, where a file is dropped.
 *
 * Dropping a file reads its first bytes (lib/file-fit) and nothing else; Yappy
 * hops to every space whose tools take that kind of file, and those tools are
 * dealt out below. The file is held in memory for those tools only
 * (lib/handoff), so opening one finds it already loaded. It is never uploaded
 * or stored.
 *
 * Mirrored, without the interaction, by board() in src/prerender/body.ts.
 */
export default function Board() {
  const { m, fmt, locale, path } = useI18n();
  const l = m.landing;
  const cats = createMemo(() => categoriesFor(locale));
  const tools = createMemo(() => toolList(m, locale));

  /** Track squares: the categories, blank squares to fill the edge, then the hand. */
  const squares = createMemo(() => {
    const list: (Category | 'blank' | 'hand')[] = [...cats()];
    while (list.length < BOARD_SLOTS.length - 1) list.push('blank');
    return [...list.slice(0, BOARD_SLOTS.length - 1), 'hand' as const];
  });

  const [dragging, setDragging] = createSignal(false);
  const [file, setFile] = createSignal<File | null>(null);
  const [lit, setLit] = createSignal<ReadonlySet<Category>>(new Set());
  const [dealt, setDealt] = createSignal<AnyToolKey[]>([]);

  let board!: HTMLDivElement;
  let pawn!: SVGSVGElement;
  let dogSpot!: HTMLDivElement;
  let input!: HTMLInputElement;
  let dealtHeading: HTMLHeadingElement | undefined;
  let at = { x: 0, y: 0 };
  let run = 0;

  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wide = () => matchMedia('(min-width: 768px)').matches;

  function spotFor(el: Element, centre: boolean) {
    const b = board.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return centre
      ? { x: r.left - b.left + r.width / 2 - 37, y: r.top - b.top + r.height / 2 - 62 }
      : { x: r.right - b.left - 60, y: r.top - b.top - 46 };
  }
  function place(to: { x: number; y: number }) {
    at = to;
    pawn.style.transform = `translate(${to.x}px, ${to.y}px)`;
  }
  function goHome() {
    pawn.style.visibility = wide() ? 'visible' : 'hidden';
    if (wide()) place(spotFor(dogSpot, true));
  }
  async function hop(el: Element) {
    const to = spotFor(el, false);
    if (!reduced()) {
      const from = at;
      const peak = { x: (from.x + to.x) / 2, y: Math.min(from.y, to.y) - 70 };
      await pawn.animate(
        [
          { transform: `translate(${from.x}px, ${from.y}px) scale(1, .9)` },
          { transform: `translate(${peak.x}px, ${peak.y}px) rotate(-8deg) scale(.96, 1.06)`, offset: 0.5 },
          { transform: `translate(${to.x}px, ${to.y + 4}px) scale(1.08, .88)`, offset: 0.9 },
          { transform: `translate(${to.x}px, ${to.y}px)` },
        ],
        { duration: 420, easing: 'cubic-bezier(.3,.7,.3,1)' },
      ).finished;
    }
    place(to);
  }

  onMount(() => {
    goHome();
    void document.fonts?.ready.then(goHome);
    const onResize = () => (lit().size ? undefined : goHome());
    addEventListener('resize', onResize);
    onCleanup(() => removeEventListener('resize', onResize));
  });

  async function play(picked: File) {
    const mine = ++run;
    const available = new Set(toolsFor(locale));
    const keys = toolsForKind(await sniff(picked)).filter((k) => available.has(k));
    if (mine !== run) return;
    const order = [...new Set(keys.map(toolCategory))];
    holdFile(picked, keys);
    setFile(picked);
    setDealt([]);
    setLit(new Set<Category>());
    goHome();
    for (const c of order) {
      const el = board.querySelector(`[data-cat="${c}"]`);
      if (el && wide()) await hop(el);
      if (mine !== run) return;
      setLit((s) => new Set([...s, c]));
    }
    setDealt(keys);
    queueMicrotask(() => dealtHeading?.focus({ preventScroll: true }));
    dealtHeading?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'nearest' });
  }

  function reset() {
    run++;
    holdFile(null);
    setFile(null);
    setDealt([]);
    setLit(new Set<Category>());
    goHome();
  }

  const dealtTools = createMemo(() => {
    const byKey = new Map(tools().map((t) => [t.key, t]));
    return dealt()
      .map((k) => byKey.get(k))
      .filter((t) => t !== undefined);
  });

  return (
    <>
      <div
        ref={board}
        class="yk-board"
        role="group"
        aria-label={l.boardLabel}
        data-lit={lit().size ? '' : undefined}
      >
        <Index each={squares()}>
          {(sq, i) => {
            const slot = BOARD_SLOTS[i]!;
            const pos = `--c:${slot.c};--r:${slot.r}`;
            const s = sq();
            if (s === 'blank') {
              return <div class="yk-space yk-space-blank" style={pos} data-side={slot.side} aria-hidden="true" />;
            }
            if (s === 'hand') {
              return (
                <a href="#your-hand" class="yk-space yk-space-hand" style={pos} data-side={slot.side}>
                  <span class="yk-space-band">
                    {fmt(l.handCount, { s: starred().length, r: recent().length })}
                  </span>
                  <span class="yk-space-body">
                    <span class="yk-space-name">{l.handTitle}</span>
                  </span>
                </a>
              );
            }
            return (
              <A
                href={path(categoryRouteKey(s))}
                class="yk-space"
                style={`${categoryStyle(s)};${pos}`}
                data-side={slot.side}
                data-cat={s}
                data-lit={lit().has(s) ? '' : undefined}
              >
                <span class="yk-space-band">{toolCountText(m, toolsFor(locale, s).length)}</span>
                <span class="yk-space-body">
                  <span class="yk-space-name">{categoryLabel(m, s)}</span>
                  <svg class="yk-space-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d={CATEGORY_GLYPHS[s]} />
                  </svg>
                </span>
              </A>
            );
          }}
        </Index>

        <div
          class="yk-start"
          data-drag={dragging() ? '' : undefined}
          onDragEnter={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragOver={(e) => e.preventDefault()}
          onDragLeave={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
          }}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            const f = e.dataTransfer?.files[0];
            if (f) void play(f);
          }}
        >
          <div>
            <p class="yk-start-kicker m-0">{l.startKicker}</p>
            <h2 class="yk-display yk-start-title">{dragging() ? l.startDropping : l.startTitle}</h2>
            <p class="mb-4 mt-0 max-w-[44ch] text-[0.95rem] text-muted">{l.startBody}</p>
            <label class="yk-cta" for="yk-start-file">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M12 16V4M6 10l6-6 6 6M4 20h16" />
              </svg>
              {l.startPick}
            </label>
            <input
              ref={input}
              id="yk-start-file"
              type="file"
              class="sr-only"
              onChange={(e) => {
                const f = e.currentTarget.files?.[0];
                e.currentTarget.value = '';
                if (f) void play(f);
              }}
            />
            <p class="mb-0 mt-3 flex items-center gap-1.5 text-[0.82rem] text-muted">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
                <rect x="5" y="11" width="14" height="10" rx="2" />
                <path d="M8 11V8a4 4 0 0 1 8 0v3" />
              </svg>
              {l.startPromise}
            </p>
          </div>
          <div ref={dogSpot} class="yk-start-dog" />
        </div>

        <Yappy class="yk-pawn" ref={(el) => (pawn = el)} />
      </div>

      <Show when={file()}>
        {(f) => (
          <section class="mt-6" aria-live="polite">
            <div class="mb-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h2 ref={dealtHeading} tabindex="-1" class="yk-display yk-dealt-h m-0 text-[1.75rem]">
                {fmt(l.dealtTitle, { name: f().name })}
              </h2>
              <Show when={dealt().length}>
                <span class="text-muted">{fmt(l.dealtSub, { n: dealt().length })}</span>
              </Show>
              <button
                type="button"
                class="yk-cta yk-cta-ghost ms-auto px-3.5 py-1.5 text-sm"
                onClick={() => {
                  reset();
                  input.click();
                }}
              >
                {l.newFile}
              </button>
            </div>
            <div class="yk-cards">
              <For each={dealtTools()}>
                {(t, i) => <ToolCard tool={t} class="yk-deal" style={`animation-delay:${i() * 60}ms`} />}
              </For>
            </div>
          </section>
        )}
      </Show>
    </>
  );
}
