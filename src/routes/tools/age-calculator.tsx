import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { type CalcSection } from '../../components/CalcTool';
import DateField from '../../components/DateField';
import { Preview } from '../previews/age-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { age, civilFromLocal, formatDate, longDate, parseDate, plural, spanText, WEEKDAY_NAMES, weekday } from '@core/dates/calendar';
import copy from '../../catalogue/age-calculator/copy';

/** Age Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('age-calculator', copy);
  const [birth, setBirth] = createSignal('');
  const [on, setOn] = createSignal(formatDate(civilFromLocal(new Date())));

  function compute(): CalcSection[] | null {
    if (birth().trim() === '') return null;
    const b = parseDate(birth(), 'date of birth');
    const a = age(b, parseDate(on(), 'date to count to'));
    const months = a.years * 12 + a.months;
    return [
      {
        rows: [
          { label: 'Age', value: spanText(a) },
          { label: 'In months', value: `${plural(months, 'month')} and ${plural(a.days, 'day')}` },
          { label: 'In weeks', value: `${plural(Math.floor(a.totalDays / 7), 'week')} and ${plural(a.totalDays % 7, 'day')}` },
          { label: 'In days', value: plural(a.totalDays, 'day') },
          {
            label: 'Next birthday',
            value: longDate(a.nextBirthday),
            hint: a.daysToNext === 0 ? `Today, turning ${a.turning}.` : `In ${plural(a.daysToNext, 'day')}, turning ${a.turning}.`,
          },
          { label: 'Born on a', value: WEEKDAY_NAMES[weekday(b)]! },
        ],
        note:
          b.month === 2 && b.day === 29
            ? 'A 29 February birthday is counted on 28 February in years without one. Some countries use 1 March for legal age; check if it matters.'
            : undefined,
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="age-calculator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="age" compute={compute} empty="Pick a date of birth to see the age.">
        <div class="grid gap-4 sm:grid-cols-2">
          <DateField id="age-birth" label="Date of birth" value={birth()} onInput={setBirth} />
          <DateField id="age-on" label="Age on" value={on()} onInput={setOn} hint="Today, unless you pick another date." />
        </div>
      </CalcTool>
      <ToolContent route="age-calculator" copy={copy} />
    </main>
  );
}
