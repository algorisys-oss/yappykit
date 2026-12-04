import { createSignal, For } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { Preview } from '../previews/iso-8601-formatter';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { readTimestamp } from '@core/timestamp/timestamp';
import { isoFormats } from '@core/dates/iso-formats';
import { allZones, deviceZone } from '@core/worldclock/zones';
import { detectCapabilities } from '@core/capability';
import copy from '../../catalogue/iso-8601-formatter/copy';

const selectClass = 'box-border min-h-11 w-full rounded border border-border bg-bg px-2 text-sm text-fg';

/** Whole seconds: a formatter showing .123 on a date typed a moment ago is noise. */
const nowIso = () => new Date(Math.floor(Date.now() / 1000) * 1000).toISOString().replace('.000Z', 'Z');

/** ISO 8601 Formatter (English only; see src/catalogue). */
export default function Tool() {
  useSeo('iso-8601-formatter', copy);
  const [input, setInput] = createSignal(nowIso());
  const [zone, setZone] = createSignal(deviceZone());
  const zones = allZones();
  const fullList = detectCapabilities().timeZoneList;
  if (!zones.includes(zone())) zones.unshift(zone());

  function compute(): CalcSection[] | null {
    if (input().trim() === '') return null;
    const z = zone();
    const f = isoFormats(readTimestamp(input(), 'auto', z).ms, z);
    return [
      {
        title: `In ${z}`,
        rows: [
          { label: 'ISO 8601', value: f.extended, hint: 'Extended format, with the zone\'s offset at that moment.' },
          { label: 'ISO 8601 basic', value: f.basic, hint: 'No separators, as in file names and some APIs.' },
          { label: 'RFC 3339', value: f.rfc3339, hint: 'The profile of ISO 8601 that JSON APIs and logs use.' },
          { label: 'Date only', value: f.dateOnly },
          { label: 'Week date', value: f.weekDate, hint: 'ISO year, week number and weekday, Monday being 1.' },
          { label: 'Ordinal date', value: f.ordinal, hint: 'Year and day of the year.' },
          { label: 'RFC 2822', value: f.rfc2822, hint: 'The email Date header form.' },
        ],
      },
      {
        title: 'Zone-free',
        rows: [
          { label: 'ISO 8601 (UTC)', value: f.utcExtended },
          { label: 'ISO 8601 basic (UTC)', value: f.utcBasic },
          { label: 'HTTP date', value: f.http, hint: 'Always in GMT, as HTTP headers require.' },
          { label: 'Unix seconds', value: f.unixSeconds },
          { label: 'Unix milliseconds', value: f.unixMs },
        ],
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="iso-8601-formatter" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="iso" compute={compute} empty="Type a date and time, or press Now.">
        <div class="flex items-end gap-2">
          <div class="min-w-0 flex-1">
            <CalcField
              id="iso-input"
              label="Date and time"
              value={input()}
              onInput={setInput}
              placeholder="2026-12-04T09:30:00Z or 1796376600"
              hint="ISO 8601, a Unix timestamp in seconds or milliseconds, or an HTTP date."
            />
          </div>
          <button
            type="button"
            onClick={() => setInput(nowIso())}
            class="mb-5 inline-flex min-h-11 items-center rounded border border-border bg-transparent px-4 text-sm font-medium text-fg transition hover:border-accent"
          >
            Now
          </button>
        </div>
        <div>
          <label class="mb-1 block text-sm font-medium" for="iso-zone">
            Time zone
          </label>
          <select id="iso-zone" class={selectClass} value={zone()} onChange={(e) => setZone(e.currentTarget.value)}>
            <For each={zones}>{(z) => <option value={z}>{z}</option>}</For>
          </select>
          <p class="mt-1 text-xs text-muted">
            The zone the results are written in, and how a date typed without an offset is read.
            {fullList ? '' : ' This browser cannot list every zone, so only the main cities are offered.'}
          </p>
        </div>
      </CalcTool>
      <ToolContent route="iso-8601-formatter" copy={copy} />
    </main>
  );
}
