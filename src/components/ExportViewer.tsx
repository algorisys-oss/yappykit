import { createSignal, For, Show, type JSX } from 'solid-js';
import { runOnce, workerOrNull } from '@core/workers/once';
import { runExportJob, type ExportJob, type ExportKind, type ExportResult, type ReportOf } from '@core/exports/read';

/**
 * What the data-export viewers (Spotify, Netflix, YouTube, Instagram) share:
 * the file field, the worker run, and the bars that draw their summaries.
 * Each page lays out its own report.
 */

/** Runs the export worker for one kind and keeps the result typed for the page. */
export function useExport<K extends ExportKind>(kind: K) {
  type R = ReportOf[K];
  const [report, setReport] = createSignal<R | null>(null);
  const [busy, setBusy] = createSignal(false);
  const [error, setError] = createSignal('');
  const [names, setNames] = createSignal('');

  async function open(files: File[]) {
    setBusy(true);
    setError('');
    setReport(null);
    setNames(files.map((f) => f.name).join(', '));
    try {
      const make = workerOrNull(() => new Worker(new URL('../core/exports/exports.worker.ts', import.meta.url), { type: 'module' }));
      const res = await runOnce<ExportJob, ExportResult>(make, { kind, files }, { fallback: runExportJob });
      const next = res.report as R;
      setReport(() => next);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      setError(/memory|allocation|Invalid string length/i.test(msg) ? 'This export is too big for this browser’s memory. Pick just the history file instead of the whole ZIP.' : msg || 'These files could not be read.');
    } finally {
      setBusy(false);
    }
  }
  return { report, busy, error, names, open };
}

export function ExportPicker(props: { id: string; label: string; accept: string; hint: JSX.Element; busy: boolean; onFiles: (files: File[]) => void }) {
  const [over, setOver] = createSignal(false);
  return (
    <div
      class={`rounded border border-dashed p-4 ${over() ? 'border-accent bg-accent-soft' : 'border-border bg-surface'}`}
      onDragOver={(e) => { if (e.dataTransfer?.types.includes('Files')) { e.preventDefault(); setOver(true); } }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        setOver(false);
        const files = [...(e.dataTransfer?.files ?? [])];
        if (files.length) { e.preventDefault(); props.onFiles(files); }
      }}
    >
      <label class="mb-2 block text-sm font-medium" for={props.id}>{props.label}</label>
      <input
        id={props.id}
        type="file"
        multiple
        accept={props.accept}
        disabled={props.busy}
        onChange={(e) => {
          const files = [...(e.currentTarget.files ?? [])];
          e.currentTarget.value = '';
          if (files.length) props.onFiles(files);
        }}
        class="box-border block w-full cursor-pointer rounded border border-border bg-bg p-2 text-sm text-fg file:me-3 file:cursor-pointer file:rounded file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-accent-fg"
      />
      <p class="mb-0 mt-2 text-xs text-muted">{props.hint}</p>
    </div>
  );
}

export function ExportStatus(props: { busy: boolean; error: string }) {
  return (
    <>
      <Show when={props.busy}><p class="text-sm text-muted" role="status">Reading the export on this device…</p></Show>
      <Show when={props.error}><p role="alert" class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg">{props.error}</p></Show>
    </>
  );
}

/** "312 h", "45 min", "3 days 4 h" from milliseconds. */
export function spoken(ms: number): string {
  const min = Math.round(ms / 60_000);
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  if (h < 48) return `${h} h ${min % 60} min`;
  return `${Math.floor(h / 24)} days ${h % 24} h`;
}

export const dateOf = (at: number | null) => (at === null || !Number.isFinite(at) ? '' : new Date(at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }));

export function Tiles(props: { items: { label: string; value: string }[] }) {
  return (
    <dl class="m-0 grid grid-cols-2 gap-3 sm:grid-cols-4">
      <For each={props.items}>
        {(t) => (
          <div class="rounded border border-border bg-surface p-3">
            <dt class="text-xs text-muted">{t.label}</dt>
            <dd class="m-0 mt-1 text-lg font-semibold text-fg">{t.value}</dd>
          </div>
        )}
      </For>
    </dl>
  );
}

/** A ranked list with a bar for each row's share of the first. */
export function BarList(props: { title: string; testid?: string; rows: { label: JSX.Element; sub?: string; value: number; shown: string }[] }) {
  const max = () => Math.max(1, ...props.rows.map((r) => r.value));
  return (
    <section>
      <h2 class="mb-2 text-base font-semibold">{props.title}</h2>
      <Show when={props.rows.length} fallback={<p class="text-sm text-muted">Nothing here for this period.</p>}>
        <ol class="m-0 list-none space-y-2 p-0" data-testid={props.testid}>
          <For each={props.rows}>
            {(r, i) => (
              <li class="relative overflow-hidden rounded border border-border p-2">
                <div class="absolute inset-y-0 left-0 bg-accent-soft" style={{ width: `${(r.value / max()) * 100}%` }} aria-hidden="true" />
                <div class="relative flex items-baseline justify-between gap-3 text-sm">
                  <span class="min-w-0 truncate"><span class="me-2 text-muted">{i() + 1}.</span>{r.label}<Show when={r.sub}><span class="ms-2 text-xs text-muted">{r.sub}</span></Show></span>
                  <span class="shrink-0 font-mono text-xs text-fg">{r.shown}</span>
                </div>
              </li>
            )}
          </For>
        </ol>
      </Show>
    </section>
  );
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** Hour-of-day and day-of-week bars, in the browser's time zone. */
export function WhenChart(props: { hours: number[]; weekdays: number[]; unit: string }) {
  const hmax = () => Math.max(1, ...props.hours);
  const dmax = () => Math.max(1, ...props.weekdays);
  const peak = () => props.hours.indexOf(Math.max(...props.hours));
  return (
    <section>
      <h2 class="mb-2 text-base font-semibold">When</h2>
      <div class="grid gap-6 sm:grid-cols-[2fr_1fr]">
        <figure class="m-0">
          <div class="flex h-24 items-end gap-px" role="img" aria-label={`${props.unit} by hour of the day; busiest around ${peak()}:00`}>
            <For each={props.hours}>{(v) => <div class="flex-1 rounded-t-sm bg-accent" style={{ height: `${Math.max(2, (v / hmax()) * 100)}%` }} />}</For>
          </div>
          <figcaption class="mt-1 flex justify-between text-xs text-muted"><span>0:00</span><span>6:00</span><span>12:00</span><span>18:00</span><span>23:00</span></figcaption>
        </figure>
        <figure class="m-0">
          <div class="flex h-24 items-end gap-1" role="img" aria-label={`${props.unit} by day of the week`}>
            <For each={props.weekdays}>{(v) => <div class="flex-1 rounded-t-sm bg-accent" style={{ height: `${Math.max(2, (v / dmax()) * 100)}%` }} />}</For>
          </div>
          <figcaption class="mt-1 flex justify-between text-xs text-muted"><For each={DAYS}>{(d) => <span>{d}</span>}</For></figcaption>
        </figure>
      </div>
      <p class="mt-2 text-xs text-muted">Busiest hour: around {peak()}:00, in this device’s time zone.</p>
    </section>
  );
}

export function PeriodSelect(props: { years: number[]; value: string; onChange: (v: string) => void; extra?: JSX.Element }) {
  return (
    <div class="flex flex-wrap items-end gap-4">
      <div>
        <label class="mb-1 block text-sm font-medium" for="export-period">Period</label>
        <select id="export-period" value={props.value} onChange={(e) => props.onChange(e.currentTarget.value)} class="box-border min-h-11 rounded border border-border bg-bg px-3 text-sm text-fg">
          <option value="all">All time</option>
          <For each={props.years}>{(y) => <option value={String(y)}>{y}</option>}</For>
        </select>
      </div>
      {props.extra}
    </div>
  );
}
