import { createSignal, For } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { SegmentedControl } from '../../lib/zen';
import { TimestampConverterPreview } from '../tool-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { isoInZone, longInZone, readTimestamp, relativeTime, unixSeconds, type Unit } from '@core/timestamp/timestamp';
import { allZones, deviceZone } from '@core/worldclock/zones';
import copy from '../../catalogue/timestamp-converter/copy';

const READ_AS: Record<'s' | 'ms' | 'iso', string> = {
  s: 'Read as seconds since 1 January 1970 UTC.',
  ms: 'Read as milliseconds since 1 January 1970 UTC.',
  iso: 'Read as a date.',
};

const selectClass = 'box-border min-h-11 w-full rounded border border-border bg-bg px-2 text-sm text-fg';

/** Timestamp Converter (English only; see src/catalogue). */
export default function Tool() {
  useSeo('timestamp-converter', copy);
  const [input, setInput] = createSignal(String(Math.floor(Date.now() / 1000)));
  const [unit, setUnit] = createSignal<Unit>('auto');
  const [zone, setZone] = createSignal(deviceZone());
  const zones = allZones();
  if (!zones.includes(zone())) zones.unshift(zone());

  function compute(): CalcSection[] | null {
    if (input().trim() === '') return null;
    const z = zone();
    const { ms, read } = readTimestamp(input(), unit(), z);
    const guessed = unit() === 'auto' && read !== 'iso' ? ' Guessed from its length; pick Seconds or Milliseconds to change it.' : '';
    return [
      {
        rows: [
          { label: 'Unix seconds', value: unixSeconds(ms) },
          { label: 'Unix milliseconds', value: String(ms) },
          { label: 'ISO 8601 (UTC)', value: new Date(ms).toISOString() },
          { label: 'HTTP date', value: new Date(ms).toUTCString(), hint: 'The RFC 7231 form used in HTTP headers and email.' },
          { label: `ISO 8601 (${z})`, value: isoInZone(ms, z) },
          { label: `In words (${z})`, value: longInZone(ms, z) },
          { label: 'Relative', value: relativeTime(ms, Date.now()), hint: 'From the moment you typed it.' },
        ],
        note: READ_AS[read] + guessed,
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="timestamp-converter" preview={TimestampConverterPreview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="timestamp" compute={compute} empty="Type a timestamp or a date, or press Now.">
        <div class="flex items-end gap-2">
          <div class="min-w-0 flex-1">
            <CalcField
              id="timestamp-input"
              label="Timestamp or date"
              value={input()}
              onInput={setInput}
              placeholder="1700000000 or 2023-11-14T22:13:20Z"
            />
          </div>
          <button
            type="button"
            onClick={() => setInput(String(unit() === 'ms' ? Date.now() : Math.floor(Date.now() / 1000)))}
            class="inline-flex min-h-11 items-center rounded border border-border bg-transparent px-4 text-sm font-medium text-fg transition hover:border-accent"
          >
            Now
          </button>
        </div>
        <div class="flex flex-wrap items-center gap-3">
          <span class="text-sm font-medium">Read numbers as</span>
          <SegmentedControl
            aria-label="Read numbers as"
            options={[
              { value: 'auto', label: 'Guess' },
              { value: 's', label: 'Seconds' },
              { value: 'ms', label: 'Milliseconds' },
            ]}
            value={unit()}
            onChange={setUnit}
          />
        </div>
        <div>
          <label class="mb-1 block text-sm font-medium" for="timestamp-zone">
            Time zone
          </label>
          <select id="timestamp-zone" class={selectClass} value={zone()} onChange={(e) => setZone(e.currentTarget.value)}>
            <For each={zones}>{(z) => <option value={z}>{z}</option>}</For>
          </select>
          <p class="mt-1 text-xs text-muted">Used for the zone results, and to read a date typed without an offset.</p>
        </div>
      </CalcTool>
      <ToolContent route="timestamp-converter" copy={copy} />
    </main>
  );
}
