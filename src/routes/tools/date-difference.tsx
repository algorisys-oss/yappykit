import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { type CalcSection } from '../../components/CalcTool';
import DateField from '../../components/DateField';
import { Preview } from '../previews/date-difference';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import {
  calendarDiff,
  civilFromLocal,
  dayNumber,
  formatDate,
  fromDayNumber,
  longDate,
  parseDate,
  plural,
  spanText,
} from '@core/dates/calendar';
import { countDays } from '@core/dates/working';
import copy from '../../catalogue/date-difference/copy';

/** Date Difference (English only; see src/catalogue). */
export default function Tool() {
  useSeo('date-difference', copy);
  const today = civilFromLocal(new Date());
  const [start, setStart] = createSignal(formatDate(today));
  const [end, setEnd] = createSignal(formatDate({ year: today.year + 1, month: 1, day: 1 }));
  const [includeEnd, setIncludeEnd] = createSignal(false);

  function compute(): CalcSection[] {
    const a = parseDate(start(), 'start date');
    const b = parseDate(end(), 'end date');
    const backwards = dayNumber(b) < dayNumber(a);
    // Counting the end date is the same as moving the end one day further out.
    const far = includeEnd() ? fromDayNumber(dayNumber(b) + (backwards ? -1 : 1)) : b;
    const count = countDays(a, b, { includeEnd: includeEnd() });
    const span = calendarDiff(a, far);
    const days = count.days;
    return [
      {
        rows: [
          { label: 'Days', value: plural(days, 'day') },
          { label: 'Weeks and days', value: `${plural(Math.floor(days / 7), 'week')} and ${plural(days % 7, 'day')}` },
          { label: 'Years, months and days', value: spanText(span) },
          {
            label: 'Weekdays',
            value: plural(count.weekdays, 'weekday'),
            hint: `Monday to Friday. The other ${plural(count.weekendDays, 'day')} fall on a Saturday or Sunday.`,
          },
          { label: 'Hours', value: plural(days * 24, 'hour'), hint: 'Whole days of 24 hours. A daylight saving change adds or removes one.' },
        ],
        note:
          `From ${longDate(a)} to ${longDate(b)}, ${includeEnd() ? 'counting both dates' : 'not counting the end date'}.` +
          (backwards ? ' The end date is before the start date, so these are the size of the gap going back.' : ''),
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="date-difference" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="date-difference" compute={compute}>
        <div class="grid gap-4 sm:grid-cols-2">
          <DateField id="date-difference-start" label="Start date" value={start()} onInput={setStart} />
          <DateField id="date-difference-end" label="End date" value={end()} onInput={setEnd} />
        </div>
        <label class="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={includeEnd()} onChange={(e) => setIncludeEnd(e.currentTarget.checked)} />
          Count the end date too (add 1 day)
        </label>
      </CalcTool>
      <ToolContent route="date-difference" copy={copy} />
    </main>
  );
}
