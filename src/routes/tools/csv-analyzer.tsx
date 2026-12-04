import { createEffect, createSignal, For, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import TableTool, { type TableCtx } from '../../components/TableTool';
import { Stats } from '../../components/CsvKit';
import { Preview } from '../previews/csv-analyzer';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import type { ColumnProfile, ColumnType, GridProfile } from '@core/tabular/profile';
import copy from '../../catalogue/csv-analyzer/copy';

const TYPE: Record<ColumnType, string> = {
  integer: 'Whole numbers',
  number: 'Numbers',
  mixed: 'Mostly numbers',
  date: 'Dates',
  boolean: 'Yes / no',
  text: 'Text',
  empty: 'Empty',
};

const num = (n: number) => n.toLocaleString('en', { maximumFractionDigits: 4 });
const pct = (part: number, whole: number) => (whole ? `${Math.round((part / whole) * 1000) / 10}%` : '0%');

function Column(props: { col: ColumnProfile; rows: number }) {
  const c = () => props.col;
  return (
    <section class="space-y-3 rounded border border-border p-4" aria-label={c().name}>
      <div class="flex flex-wrap items-baseline justify-between gap-2">
        <h3 class="m-0 break-all text-base font-semibold">{c().name}</h3>
        <span class={`rounded px-2 py-0.5 text-xs font-medium ${c().type === 'mixed' || c().type === 'empty' ? 'bg-danger-soft text-fg' : 'bg-accent-soft text-fg'}`}>
          {TYPE[c().type]}
        </span>
      </div>
      <Stats
        items={[
          ['Filled', `${c().filled.toLocaleString('en')} (${pct(c().filled, props.rows)})`],
          ['Blank', c().empty],
          ['Distinct', c().distinct],
        ]}
      />
      <Show when={c().min !== undefined}>
        <Stats
          items={[
            ['Min', num(c().min!)],
            ['Max', num(c().max!)],
            ['Mean', num(c().mean!)],
            ['Sum', num(c().sum!)],
          ]}
        />
      </Show>
      <Show when={c().earliest}>
        <Stats
          items={[
            ['Earliest', c().earliest!],
            ['Latest', c().latest!],
          ]}
        />
      </Show>
      <Show when={c().odd?.length}>
        <p class="m-0 text-sm text-fg">
          Not numbers: <For each={c().odd}>{(v, i) => <><Show when={i() > 0}>, </Show><code class="break-all">{v}</code></>}</For>. The min, max and mean leave these out.
        </p>
      </Show>
      <Show when={c().top.length && c().distinct < props.rows}>
        <div>
          <p class="m-0 mb-1 text-xs font-medium text-muted">Most common</p>
          <ul class="m-0 list-none space-y-1 p-0 text-sm">
            <For each={c().top}>
              {(t) => (
                <li class="flex items-center gap-2">
                  <span class="min-w-0 flex-1 truncate" title={t.value}>
                    {t.value}
                  </span>
                  <span class="h-2 rounded bg-accent" style={{ width: `${Math.max(4, (t.count / c().filled) * 96)}px` }} aria-hidden="true" />
                  <span class="w-12 text-end tabular-nums text-muted">{t.count.toLocaleString('en')}</span>
                </li>
              )}
            </For>
          </ul>
        </div>
      </Show>
    </section>
  );
}

function Report(props: { ctx: TableCtx }) {
  const [profile, setProfile] = createSignal<GridProfile | null>(null);
  createEffect(() => {
    props.ctx.opened();
    setProfile(null);
    void props.ctx.run({ op: 'profile' }).then((r) => {
      if (r?.value.op === 'profile') setProfile(r.value.profile);
    });
  });
  const flagged = () => profile()?.columns.filter((c) => c.type === 'mixed' || c.type === 'empty') ?? [];
  return (
    <Show when={profile()} fallback={<p class="text-sm text-muted" role="status">Profiling the columns…</p>}>
      {(p) => (
        <div class="space-y-4">
          <Show when={flagged().length}>
            <div class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="status">
              <For each={flagged()}>
                {(c) => (
                  <p class="m-0">
                    <strong class="break-all">{c.name}</strong>{' '}
                    {c.type === 'empty' ? 'has no values at all.' : 'is mostly numbers with a few values that are not, often a typo or a placeholder such as n/a.'}
                  </p>
                )}
              </For>
            </div>
          </Show>
          <div class="grid gap-4 sm:grid-cols-2">
            <For each={p().columns}>{(c) => <Column col={c} rows={p().rows} />}</For>
          </div>
        </div>
      )}
    </Show>
  );
}

/** CSV Analyzer (English only; see src/catalogue). */
export default function Tool() {
  useSeo('csv-analyzer', copy);
  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="csv-analyzer" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <TableTool id="csv-analyzer" tool="csv-analyzer">
        {(ctx) => <Report ctx={ctx} />}
      </TableTool>
      <ToolContent route="csv-analyzer" copy={copy} />
    </main>
  );
}
