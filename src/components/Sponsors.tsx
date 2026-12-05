import { For, Show, type JSX } from 'solid-js';
import { A } from '@solidjs/router';
import { useI18n } from '../i18n/runtime';
import { trackEvent } from '../lib/analytics';
import { SPONSOR_CONTACT, gridViews, headlineView, sponsorRel, toolSponsorView, type SponsorView } from '../content/sponsor';

/**
 * The sponsor slots (src/content/sponsor.ts). prerender/body.ts emits the same
 * markup from the same view functions, so the static page and the hydrated one
 * agree. Plain markup only: the home page is budget-gated and ships no
 * component-library JS.
 */

/** A paid link leaves the site in a new tab; the invitation is a site link. */
function SlotLink(props: { v: SponsorView; class: string; children: JSX.Element }) {
  return (
    <Show
      when={props.v.external}
      fallback={
        <A href={props.v.href} class={props.class}>
          {props.children}
        </A>
      }
    >
      <a
        href={props.v.href}
        rel={sponsorRel(props.v)}
        target="_blank"
        class={props.class}
        onClick={() => trackEvent('sponsor_click', { sponsor: props.v.title, slot: props.v.slot ?? 'tool' })}
      >
        {props.children}
      </a>
    </Show>
  );
}

function Logo(props: { v: SponsorView }) {
  return (
    <Show
      when={props.v.logo}
      fallback={
        <Show when={!props.v.external}>
          <span
            class="grid h-10 w-10 shrink-0 place-items-center rounded border-2 border-dashed border-border font-mono text-lg font-black text-muted"
            aria-hidden="true"
          >
            +
          </span>
        </Show>
      }
    >
      {(src) => <img src={src()} alt="" width="40" height="40" class="h-10 w-10 shrink-0 rounded object-contain" />}
    </Show>
  );
}

/**
 * One card on a tool page, between the article and the FAQ. min-h reserves its
 * height in both states, so a sponsor arriving or a logo loading cannot move
 * the FAQ under a reader's finger.
 */
export function ToolSponsor(props: { route: string }) {
  const { m, path } = useI18n();
  const v = () => toolSponsorView(m, props.route, path('contact'));
  return (
    <aside
      aria-label={m.content.sponsorLabel}
      class="box-border min-h-[7.5rem] rounded-lg border border-border bg-surface p-4"
      data-sponsor
    >
      <p class="m-0 text-xs font-semibold uppercase tracking-wider text-muted">{m.content.sponsorLabel}</p>
      <div class="mt-2 flex flex-wrap items-center gap-x-4 gap-y-3">
        <Logo v={v()} />
        <div class="min-w-48 flex-1">
          <p class="m-0 text-sm font-semibold text-fg">{v().title}</p>
          <p class="m-0 mt-1 max-w-prose text-xs leading-relaxed text-muted">{v().line}</p>
        </div>
        <SlotLink
          v={v()}
          class="shrink-0 rounded border border-border px-3 py-1.5 text-xs font-medium text-fg no-underline transition hover:border-accent hover:text-accent"
        >
          {v().cta}
        </SlotLink>
      </div>
    </aside>
  );
}

/** The home page's "Powered by" line, beside the tool count. Absent when unsold. */
export function PoweredBy() {
  const { m } = useI18n();
  return (
    <Show when={headlineView(m)}>
      {(v) => (
        <span class="text-sm text-muted" data-sponsor-headline>
          · {m.content.poweredBy}{' '}
          <SlotLink v={v()} class="font-semibold text-fg underline hover:text-accent">
            {v().title}
          </SlotLink>
          <span class="hidden sm:inline"> · {v().line}</span>
        </span>
      )}
    </Show>
  );
}

/** The home page's "Sponsored by" grid, ending in the invitation tile. */
export function SponsorGrid() {
  const { m, path } = useI18n();
  return (
    <section class="pt-12" aria-labelledby="sponsors-h" data-sponsor-grid>
      <h2 id="sponsors-h" class="yk-display yk-h2">
        {m.content.sponsoredBy}
      </h2>
      <ul class="mt-3 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
        <For each={gridViews(m, path('contact'))}>
          {(v) => (
            <li class="min-w-0">
              <SlotLink
                v={v}
                class={`box-border flex h-full min-w-0 items-center gap-3 rounded-lg border bg-surface p-3 no-underline transition hover:border-accent ${v.external ? 'border-border' : 'border-dashed border-border'}`}
              >
                <Logo v={v} />
                <span class="min-w-0">
                  <span class="block truncate text-sm font-semibold text-fg">{v.title}</span>
                  <span class="block text-xs leading-snug text-muted">{v.line}</span>
                </span>
              </SlotLink>
            </li>
          )}
        </For>
      </ul>
      <p class="m-0 mt-3 text-sm text-muted" data-sponsor-contact>
        {m.content.sponsorOnX}{' '}
        <a href={SPONSOR_CONTACT.href} rel="noopener" target="_blank" class="font-semibold text-fg underline hover:text-accent">
          {SPONSOR_CONTACT.handle}
        </a>
      </p>
    </section>
  );
}
