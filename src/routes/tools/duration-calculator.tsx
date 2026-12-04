import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { type CalcSection } from '../../components/CalcTool';
import { CalcSelect } from '../../components/CalcExtras';
import { Preview } from '../previews/duration-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { formatNumber } from '@core/calc/number';
import { durationInWords, formatHms, sumDurations, toIsoDuration } from '@core/dates/duration';
import copy from '../../catalogue/duration-calculator/copy';

const TWO_PART = [
  { value: 'hm', label: 'Hours and minutes (1:30 is 90 minutes)' },
  { value: 'ms', label: 'Minutes and seconds (1:30 is 90 seconds)' },
] as const;

/** Duration Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('duration-calculator', copy);
  const [text, setText] = createSignal('1h 30m\n2:20:00\n- 45m');
  const [twoPart, setTwoPart] = createSignal<'hm' | 'ms'>('hm');

  function compute(): CalcSection[] | null {
    if (text().trim() === '') return null;
    const { totalMs, count } = sumDurations(text(), { twoPart: twoPart() });
    const sign = totalMs < 0 ? 'minus ' : '';
    return [
      {
        rows: [
          { label: 'Total', value: formatHms(totalMs), hint: 'Hours, minutes and seconds.' },
          { label: 'In words', value: sign + durationInWords(totalMs) },
          { label: 'ISO 8601', value: toIsoDuration(totalMs) },
          { label: 'In hours', value: formatNumber(totalMs / 3_600_000, 4) },
          { label: 'In minutes', value: formatNumber(totalMs / 60_000, 3) },
          { label: 'In seconds', value: formatNumber(totalMs / 1000, 3) },
        ],
        note:
          `${count === 1 ? '1 line' : `${count} lines`} added up.` +
          (totalMs < 0 ? ' The lines taken away come to more than the lines added, so the total is negative.' : ''),
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="duration-calculator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="duration" compute={compute} empty="Type one or more durations, one per line.">
        <div>
          <label class="mb-1 block text-sm font-medium" for="duration-lines">
            Durations, one per line
          </label>
          <textarea
            id="duration-lines"
            rows={6}
            value={text()}
            onInput={(e) => setText(e.currentTarget.value)}
            spellcheck={false}
            aria-describedby="duration-lines-hint"
            class="box-border w-full rounded border border-border bg-bg px-3 py-2 font-mono text-sm text-fg"
          />
          <p id="duration-lines-hint" class="mt-1 text-xs text-muted">
            Write them as 1h 30m, 90 min, 2:20:00, 1.5 hours or PT1H30M. Start a line with a minus sign to take it away. A bare number
            is minutes.
          </p>
        </div>
        <CalcSelect id="duration-two-part" label="Read 1:30 as" value={twoPart()} onChange={setTwoPart} options={TWO_PART} />
      </CalcTool>
      <ToolContent route="duration-calculator" copy={copy} />
    </main>
  );
}
