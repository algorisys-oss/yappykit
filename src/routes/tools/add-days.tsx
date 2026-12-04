import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CalcModes } from '../../components/CalcExtras';
import DateField from '../../components/DateField';
import { Preview } from '../previews/add-days';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseOptional } from '@core/calc/number';
import { civilFromLocal, daysBetween, formatDate, longDate, parseDate, plural, shiftDate } from '@core/dates/calendar';
import copy from '../../catalogue/add-days/copy';

type Way = 'add' | 'subtract';

const WAYS = [
  { value: 'add', label: 'Add' },
  { value: 'subtract', label: 'Subtract' },
] as const;

/** Add / Subtract Days (English only; see src/catalogue). */
export default function Tool() {
  useSeo('add-days', copy);
  const [start, setStart] = createSignal(formatDate(civilFromLocal(new Date())));
  const [way, setWay] = createSignal<Way>('add');
  const [years, setYears] = createSignal('');
  const [months, setMonths] = createSignal('');
  const [weeks, setWeeks] = createSignal('');
  const [days, setDays] = createSignal('90');

  function compute(): CalcSection[] {
    const from = parseDate(start(), 'start date');
    const sign = way() === 'add' ? 1 : -1;
    // Big enough for any real plan, small enough that the result stays a date JavaScript can hold.
    const read = (text: string, label: string, max: number) => sign * parseOptional(text, label, 0, { integer: true, min: 0, max });
    const by = {
      years: read(years(), 'Years', 10_000),
      months: read(months(), 'Months', 120_000),
      weeks: read(weeks(), 'Weeks', 520_000),
      days: read(days(), 'Days', 3_650_000),
    };
    const { date, clamped } = shiftDate(from, by);
    const gap = daysBetween(from, date);
    return [
      {
        rows: [
          { label: 'Result', value: longDate(date) },
          { label: 'ISO date', value: formatDate(date) },
          {
            label: 'Days from the start date',
            value: plural(Math.abs(gap), 'day'),
            hint: gap < 0 ? 'Before the start date.' : gap > 0 ? 'After the start date.' : 'The same day.',
          },
        ],
        note: clamped
          ? `The start date's day does not exist in the month you land in, so the result is that month's last day. Years and months are applied first, then weeks and days.`
          : 'Years and months are applied first, then weeks and days.',
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="add-days" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="add-days" compute={compute}>
        <div class="grid gap-4 sm:grid-cols-2">
          <DateField id="add-days-start" label="Start date" value={start()} onInput={setStart} />
          <CalcModes label="Add or subtract" value={way()} onChange={setWay} options={WAYS} />
        </div>
        <div class="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <CalcField id="add-days-years" label="Years" value={years()} onInput={setYears} inputMode="numeric" placeholder="0" />
          <CalcField id="add-days-months" label="Months" value={months()} onInput={setMonths} inputMode="numeric" placeholder="0" />
          <CalcField id="add-days-weeks" label="Weeks" value={weeks()} onInput={setWeeks} inputMode="numeric" placeholder="0" />
          <CalcField id="add-days-days" label="Days" value={days()} onInput={setDays} inputMode="numeric" placeholder="0" />
        </div>
      </CalcTool>
      <ToolContent route="add-days" copy={copy} />
    </main>
  );
}
