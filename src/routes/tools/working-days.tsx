import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { type CalcSection } from '../../components/CalcTool';
import { CalcSelect } from '../../components/CalcExtras';
import DateField from '../../components/DateField';
import { Preview } from '../previews/working-days';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { civilFromLocal, formatDate, longDate, parseDate, plural, shiftDate } from '@core/dates/calendar';
import { countDays, parseHolidays } from '@core/dates/working';
import copy from '../../catalogue/working-days/copy';

const WEEKENDS = [
  { value: '6,0', label: 'Saturday and Sunday' },
  { value: '5,6', label: 'Friday and Saturday' },
  { value: '0', label: 'Sunday only' },
  { value: '5', label: 'Friday only' },
] as const;

const NAMES: Record<string, string> = { '6,0': 'Saturday or Sunday', '5,6': 'Friday or Saturday', '0': 'Sunday', '5': 'Friday' };

/** Working Days Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('working-days', copy);
  const today = civilFromLocal(new Date());
  const [start, setStart] = createSignal(formatDate(today));
  const [end, setEnd] = createSignal(formatDate(shiftDate(today, { days: 30 }).date));
  const [includeEnd, setIncludeEnd] = createSignal(true);
  const [weekend, setWeekend] = createSignal<string>('6,0');
  const [holidays, setHolidays] = createSignal('');

  function compute(): CalcSection[] {
    const a = parseDate(start(), 'start date');
    const b = parseDate(end(), 'end date');
    const list = parseHolidays(holidays());
    const r = countDays(a, b, { includeEnd: includeEnd(), weekend: weekend().split(',').map(Number), holidays: list.dates });
    const notes = [`From ${longDate(a)} to ${longDate(b)}, ${includeEnd() ? 'counting both dates' : 'not counting the end date'}.`];
    if (list.rejected.length) {
      notes.push(`Not read as dates, so not taken off: ${list.rejected.slice(0, 5).join('; ')}${list.rejected.length > 5 ? ' and more' : ''}. Write each one as YYYY-MM-DD.`);
    }
    return [
      {
        rows: [
          { label: 'Working days', value: plural(r.working, 'working day') },
          { label: 'Calendar days', value: plural(r.days, 'day') },
          { label: 'Weekend days', value: plural(r.weekendDays, 'day'), hint: `Days that fall on a ${NAMES[weekend()]}.` },
          {
            label: 'Holidays taken off',
            value: plural(r.holidaysOff.length, 'holiday'),
            hint: r.holidaysOff.length
              ? r.holidaysOff.map(longDate).join('; ')
              : 'Only holidays on a working day inside the span count.',
          },
        ],
        note: notes.join(' '),
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="working-days" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="working-days" compute={compute}>
        <div class="grid gap-4 sm:grid-cols-2">
          <DateField id="working-days-start" label="Start date" value={start()} onInput={setStart} />
          <DateField id="working-days-end" label="End date" value={end()} onInput={setEnd} />
          <CalcSelect id="working-days-weekend" label="Weekend" value={weekend()} onChange={setWeekend} options={WEEKENDS} />
          <label class="flex items-center gap-2 self-end pb-3 text-sm">
            <input type="checkbox" checked={includeEnd()} onChange={(e) => setIncludeEnd(e.currentTarget.checked)} />
            Count the end date too
          </label>
        </div>
        <div>
          <label class="mb-1 block text-sm font-medium" for="working-days-holidays">
            Holidays (optional)
          </label>
          <textarea
            id="working-days-holidays"
            rows={4}
            value={holidays()}
            onInput={(e) => setHolidays(e.currentTarget.value)}
            placeholder={'2026-12-25 Christmas Day\n2027-01-01'}
            spellcheck={false}
            aria-describedby="working-days-holidays-hint"
            class="box-border w-full rounded border border-border bg-bg px-3 py-2 font-mono text-sm text-fg"
          />
          <p id="working-days-holidays-hint" class="mt-1 text-xs text-muted">
            One date per line or separated by commas, as YYYY-MM-DD. Anything after the date is ignored, so names are fine. No holiday
            calendar is built in: paste the ones that apply to you.
          </p>
        </div>
      </CalcTool>
      <ToolContent route="working-days" copy={copy} />
    </main>
  );
}
