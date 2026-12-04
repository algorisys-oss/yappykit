import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { type CalcSection } from '../../components/CalcTool';
import { Preview } from '../previews/statistics-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { describeData, display, readNumbers } from '@core/maths/statistics';
import copy from '../../catalogue/statistics-calculator/copy';

const EXAMPLE = '72, 85, 90, 66, 85, 78, 94, 85, 70, 88';

/** Statistics Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('statistics-calculator', copy);
  const [text, setText] = createSignal(EXAMPLE);

  function compute(): CalcSection[] | null {
    if (text().trim() === '') return null;
    const d = describeData(readNumbers(text()));
    const one = d.count === 1;
    const noSample = 'Needs at least two numbers.';
    return [
      {
        title: 'Centre',
        rows: [
          { label: 'Count', value: d.count.toLocaleString('en') },
          { label: 'Sum', value: display(d.sum) },
          { label: 'Mean (average)', value: display(d.mean) },
          { label: 'Median', value: display(d.median), hint: d.count % 2 === 0 ? 'The mean of the two middle values.' : 'The middle value once sorted.' },
          {
            label: d.modes.length > 1 ? 'Modes' : 'Mode',
            value: d.modes.length === 0 ? 'None' : d.modes.map(display).join(', '),
            hint: d.modes.length === 0 ? 'Every value appears equally often.' : undefined,
          },
        ],
      },
      {
        title: 'Spread',
        rows: [
          { label: 'Minimum', value: display(d.min) },
          { label: 'Maximum', value: display(d.max) },
          { label: 'Range', value: display(d.range) },
          {
            label: 'Standard deviation (sample)',
            value: d.sampleSd === null ? 'None' : display(d.sampleSd),
            hint: one ? noSample : 'Use this when the numbers are some of a larger group. Excel STDEV.S.',
          },
          { label: 'Variance (sample)', value: d.sampleVariance === null ? 'None' : display(d.sampleVariance), hint: one ? noSample : undefined },
          {
            label: 'Standard deviation (population)',
            value: display(d.populationSd),
            hint: 'Use this when the numbers are the whole group. Excel STDEV.P.',
          },
          { label: 'Variance (population)', value: display(d.populationVariance) },
        ],
        note: 'Shown to 10 significant digits, with no thousands separators, so a value pastes straight into a spreadsheet.',
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="statistics-calculator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="statistics" compute={compute} empty="Type or paste some numbers to see their statistics.">
        <div>
          <label class="mb-1 block text-sm font-medium" for="statistics-input">
            Numbers
          </label>
          <textarea
            id="statistics-input"
            value={text()}
            onInput={(e) => setText(e.currentTarget.value)}
            spellcheck={false}
            aria-describedby="statistics-input-hint"
            class="box-border h-36 w-full rounded border border-border bg-bg p-3 font-mono text-sm text-fg"
          />
          <p id="statistics-input-hint" class="mt-1 text-xs text-muted">
            Separate them with commas, spaces, semicolons or new lines. A column pasted from a spreadsheet works. 1,000 reads as one thousand.
          </p>
        </div>
      </CalcTool>
      <ToolContent route="statistics-calculator" copy={copy} />
    </main>
  );
}
