import { createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CalcModes } from '../../components/CalcExtras';
import { Preview } from '../previews/time-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { formatNumber } from '@core/calc/number';
import { addToClock, clockDifference, dayLabel, formatClock, parseClock } from '@core/dates/clock';
import { durationInWords, formatHms, parseDurationMs } from '@core/dates/duration';
import copy from '../../catalogue/time-calculator/copy';

type Mode = 'add' | 'subtract' | 'between';

const MODES = [
  { value: 'add', label: 'Add time' },
  { value: 'subtract', label: 'Subtract time' },
  { value: 'between', label: 'Time between' },
] as const;

/** Time Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('time-calculator', copy);
  const [mode, setMode] = createSignal<Mode>('add');
  const [start, setStart] = createSignal('09:30');
  const [amount, setAmount] = createSignal('8h 45m');
  const [end, setEnd] = createSignal('17:15');

  function shifted(): CalcSection[] {
    const from = parseClock(start());
    const by = parseDurationMs(amount(), { twoPart: 'hm' });
    const r = addToClock(from, mode() === 'add' ? by : -by);
    const clock = formatClock(r.clockMs);
    return [
      {
        rows: [
          { label: 'Result', value: clock.h24, hint: `On ${dayLabel(r.dayOffset)}.` },
          { label: '12-hour clock', value: clock.h12 },
        ],
        note: `${formatClock(from).h24} ${mode() === 'add' ? 'plus' : 'minus'} ${formatHms(by)}.`,
      },
    ];
  }

  function between(): CalcSection[] {
    const d = clockDifference(parseClock(start()), parseClock(end()));
    return [
      {
        rows: [
          { label: 'Time between', value: formatHms(d.ms) },
          { label: 'In words', value: durationInWords(d.ms) },
          { label: 'In hours', value: formatNumber(d.ms / 3_600_000, 4), hint: 'Decimal hours, as timesheets ask for.' },
          { label: 'In minutes', value: formatNumber(d.ms / 60_000, 2) },
        ],
        note: d.crossesMidnight
          ? 'The end time is earlier than the start time, so it is read as the next day, as on a night shift.'
          : 'Both times are on the same day.',
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="time-calculator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="time-calc" compute={() => (mode() === 'between' ? between() : shifted())}>
        <CalcModes label="What do you want to work out?" value={mode()} onChange={setMode} options={MODES} />
        <div class="grid gap-4 sm:grid-cols-2">
          <CalcField id="time-calc-start" label="Start time" value={start()} onInput={setStart} placeholder="14:30 or 2:30 pm" />
          <Show
            when={mode() === 'between'}
            fallback={
              <CalcField
                id="time-calc-amount"
                label={mode() === 'add' ? 'Time to add' : 'Time to subtract'}
                value={amount()}
                onInput={setAmount}
                placeholder="1h 30m"
                hint="Like 1h 30m, 2:15 (hours and minutes) or 90 min."
              />
            }
          >
            <CalcField id="time-calc-end" label="End time" value={end()} onInput={setEnd} placeholder="17:00 or 5 pm" />
          </Show>
        </div>
      </CalcTool>
      <ToolContent route="time-calculator" copy={copy} />
    </main>
  );
}
