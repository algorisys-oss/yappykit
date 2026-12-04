import { createSignal, onCleanup, onMount } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { Preview } from '../previews/relative-time';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { isoInZone, longInZone, readTimestamp } from '@core/timestamp/timestamp';
import { exactDifference, relativeFrom } from '@core/dates/relative';
import { deviceZone } from '@core/worldclock/zones';
import copy from '../../catalogue/relative-time/copy';

/** Relative Time (English only; see src/catalogue). */
export default function Tool() {
  useSeo('relative-time', copy);
  const zone = deviceZone();
  const [input, setInput] = createSignal(`${new Date().getFullYear() + 1}-01-01T00:00`);
  const [base, setBase] = createSignal('');
  const [now, setNow] = createSignal(Date.now());

  // Only the "compared with now" answer moves, and it is recomputed from the clock each time, not counted.
  onMount(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    onCleanup(() => clearInterval(id));
  });

  function compute(): CalcSection[] | null {
    if (input().trim() === '') return null;
    const ms = readTimestamp(input(), 'auto', zone).ms;
    const live = base().trim() === '';
    const from = live ? now() : readTimestamp(base(), 'auto', zone).ms;
    const r = relativeFrom(ms, from);
    const exact = exactDifference(ms, from);
    const when = ms === from ? 'The same moment.' : exact.future ? 'In the future.' : 'In the past.';
    return [
      {
        rows: [
          { label: 'Relative', value: r.numeric, hint: 'The largest whole unit, rounded down.' },
          { label: 'In everyday words', value: r.natural, hint: 'As apps write it: "yesterday", "next month".' },
          { label: 'Exact difference', value: exact.text, hint: when },
          { label: 'The date, in full', value: longInZone(ms, zone) },
          { label: 'ISO 8601', value: isoInZone(ms, zone) },
        ],
        note: live
          ? `Compared with now, updated every second. Dates without an offset are read in ${zone}.`
          : `Compared with ${isoInZone(from, zone)}. Dates without an offset are read in ${zone}.`,
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="relative-time" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="relative" compute={compute} empty="Type a date and time.">
        <CalcField
          id="relative-input"
          label="Date and time"
          value={input()}
          onInput={setInput}
          placeholder="2026-12-25T18:00 or 1796376600"
          hint="ISO 8601 such as 2026-12-25 or 2026-12-25T18:00, a Unix timestamp, or an HTTP date."
        />
        <CalcField
          id="relative-base"
          label="Compared with (optional)"
          value={base()}
          onInput={setBase}
          placeholder="Now"
          hint="Leave blank to compare with the current time."
        />
      </CalcTool>
      <ToolContent route="relative-time" copy={copy} />
    </main>
  );
}
