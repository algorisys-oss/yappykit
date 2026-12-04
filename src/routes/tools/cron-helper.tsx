import { createSignal, For } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CronHelperPreview } from '../tool-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { explainCron, nextRuns, neverReason, parseCron } from '@core/cron/cron';
import { isoInZone } from '@core/timestamp/timestamp';
import { allZones, deviceZone } from '@core/worldclock/zones';
import copy from '../../catalogue/cron-helper/copy';

const EXAMPLES: { expr: string; label: string }[] = [
  { expr: '*/15 * * * *', label: 'Every 15 minutes' },
  { expr: '0 9 * * 1-5', label: 'Weekdays at 9' },
  { expr: '0 0 1 * *', label: 'First of the month' },
  { expr: '30 2 * * 0', label: 'Sundays at 2:30' },
];

const COUNTS = [5, 10, 20];
const selectClass = 'box-border min-h-11 w-full rounded border border-border bg-bg px-2 text-sm text-fg';

function friendly(ms: number, zone: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: zone,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZoneName: 'short',
  }).format(ms);
}

const DST_NOTE = {
  skipped: 'The clocks skip this time tonight, so cron runs it when they jump forward.',
  repeated: 'The clocks go back, so this hour happens twice and a repeating job runs in both.',
};

/** Cron Expression Helper (English only; see src/catalogue). */
export default function Tool() {
  useSeo('cron-helper', copy);
  const [expr, setExpr] = createSignal('0 9 * * 1-5');
  const [zone, setZone] = createSignal(deviceZone());
  const [count, setCount] = createSignal(5);
  const zones = allZones();
  if (!zones.includes(zone())) zones.unshift(zone());

  function compute(): CalcSection[] | null {
    if (expr().trim() === '') return null;
    const c = parseCron(expr());
    const z = zone();
    const never = neverReason(c);
    const runs = nextRuns(c, Date.now(), z, count());
    return [
      {
        title: 'In words',
        rows: [
          { label: 'Schedule', value: explainCron(c) },
          { label: 'Expression', value: c.source },
        ],
      },
      {
        title: `Next runs (${z})`,
        rows: never
          ? [{ label: 'Next run', value: 'Never', hint: never }]
          : runs.map((r, i) => ({
              label: `Run ${i + 1}`,
              value: friendly(r.ms, z),
              hint: [isoInZone(r.ms, z), r.dst ? DST_NOTE[r.dst] : ''].filter(Boolean).join('. '),
            })),
        note: 'Counted from the moment you typed, as Vixie cron and cronie run it.',
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="cron-helper" preview={CronHelperPreview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="cron" compute={compute} empty="Type a cron expression, like 0 9 * * 1-5.">
        <CalcField
          id="cron-input"
          label="Cron expression"
          value={expr()}
          onInput={setExpr}
          placeholder="0 9 * * 1-5"
          hint="Minute, hour, day of month, month, day of week. Or @daily, @weekly and friends."
        />
        <div class="flex flex-wrap gap-2" role="group" aria-label="Examples">
          <For each={EXAMPLES}>
            {(ex) => (
              <button
                type="button"
                onClick={() => setExpr(ex.expr)}
                class="inline-flex min-h-11 items-center rounded border border-border bg-transparent px-3 text-sm text-fg transition hover:border-accent"
              >
                {ex.label}
              </button>
            )}
          </For>
        </div>
        <div class="grid gap-3 sm:grid-cols-[minmax(0,1fr)_8rem]">
          <div>
            <label class="mb-1 block text-sm font-medium" for="cron-zone">
              Time zone
            </label>
            <select id="cron-zone" class={selectClass} value={zone()} onChange={(e) => setZone(e.currentTarget.value)}>
              <For each={zones}>{(z) => <option value={z}>{z}</option>}</For>
            </select>
          </div>
          <div>
            <label class="mb-1 block text-sm font-medium" for="cron-count">
              How many runs
            </label>
            <select id="cron-count" class={selectClass} value={count()} onChange={(e) => setCount(Number(e.currentTarget.value))}>
              <For each={COUNTS}>{(n) => <option value={n}>{n}</option>}</For>
            </select>
          </div>
        </div>
      </CalcTool>
      <ToolContent route="cron-helper" copy={copy} />
    </main>
  );
}
