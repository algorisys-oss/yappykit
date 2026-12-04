import { createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CalcModes } from '../../components/CalcExtras';
import DateField from '../../components/DateField';
import { Preview } from '../previews/week-number';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseNumber } from '@core/calc/number';
import { civilFromLocal, formatDate, longDate, parseDate, WEEKDAY_NAMES } from '@core/dates/calendar';
import { dayOfYear, isoWeek, weekDates, weeksInYear } from '@core/dates/week';
import copy from '../../catalogue/week-number/copy';

type Mode = 'date' | 'week';

const MODES = [
  { value: 'date', label: 'Week of a date' },
  { value: 'week', label: 'Dates of a week' },
] as const;

const pad = (n: number) => String(n).padStart(2, '0');

/** Week Number (English only; see src/catalogue). */
export default function Tool() {
  useSeo('week-number', copy);
  const today = civilFromLocal(new Date());
  const [mode, setMode] = createSignal<Mode>('date');
  const [date, setDate] = createSignal(formatDate(today));
  const [year, setYear] = createSignal(String(isoWeek(today).weekYear));
  const [week, setWeek] = createSignal(String(isoWeek(today).week));

  function ofDate(): CalcSection[] {
    const d = parseDate(date(), 'date');
    const w = isoWeek(d);
    const days = weekDates(w.weekYear, w.week);
    const daysInYear = dayOfYear({ year: d.year, month: 12, day: 31 });
    return [
      {
        rows: [
          { label: 'ISO week', value: `Week ${w.week}`, hint: w.weekYear === d.year ? undefined : `Of ${w.weekYear}, the year this week's Thursday falls in.` },
          { label: 'ISO week date', value: `${w.weekYear}-W${pad(w.week)}-${w.weekday}`, hint: `Day ${w.weekday} of the week, counting Monday as 1.` },
          { label: 'Week runs', value: `${longDate(days[0]!)} to ${longDate(days[6]!)}` },
          { label: 'Day of the year', value: `${dayOfYear(d)} of ${daysInYear}` },
          { label: `Weeks in ${w.weekYear}`, value: String(weeksInYear(w.weekYear)) },
        ],
        note: 'ISO 8601 weeks start on Monday, and week 1 is the week with the year\'s first Thursday in it.',
      },
    ];
  }

  function ofWeek(): CalcSection[] {
    const y = parseNumber(year(), 'Year', { integer: true, min: 1, max: 9999 });
    const n = parseNumber(week(), 'Week number', { integer: true, min: 1, max: 53 });
    const days = weekDates(y, n);
    return [
      {
        title: `${y}-W${pad(n)}`,
        rows: days.map((d, i) => ({ label: WEEKDAY_NAMES[(i + 1) % 7]!, value: formatDate(d), hint: longDate(d) })),
        note: `${y} has ${weeksInYear(y)} ISO weeks.`,
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="week-number" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="week-number" compute={() => (mode() === 'date' ? ofDate() : ofWeek())}>
        <CalcModes label="What do you want to find?" value={mode()} onChange={setMode} options={MODES} />
        <Show
          when={mode() === 'date'}
          fallback={
            <div class="grid gap-4 sm:grid-cols-2">
              <CalcField id="week-number-year" label="Year" value={year()} onInput={setYear} inputMode="numeric" />
              <CalcField id="week-number-week" label="Week number" value={week()} onInput={setWeek} inputMode="numeric" />
            </div>
          }
        >
          <DateField id="week-number-date" label="Date" value={date()} onInput={setDate} />
        </Show>
      </CalcTool>
      <ToolContent route="week-number" copy={copy} />
    </main>
  );
}
