import { createMemo, createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CalcModes } from '../../components/CalcExtras';
import { Preview } from '../previews/rule-of-72';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseNumber, formatNumber } from '@core/calc/number';
import { doublingRate, doublingYears } from '@core/finance/rule-of-72';
import copy from '../../catalogue/rule-of-72/copy';

type Mode = 'years' | 'rate';

const MODES: ReadonlyArray<{ value: Mode; label: string }> = [
  { value: 'years', label: 'Years to double' },
  { value: 'rate', label: 'Rate to double' },
];

/** Rule of 72 (English only; see src/catalogue). */
export default function Tool() {
  useSeo('rule-of-72', copy);
  const [mode, setMode] = createSignal<Mode>('years');
  const [rate, setRate] = createSignal('6');
  const [years, setYears] = createSignal('8');

  const result = createMemo(() => {
    try {
      if (mode() === 'years') {
        const input = parseNumber(rate(), 'Yearly return', { max: 1000 });
        return { ...doublingYears(input), input };
      }
      const input = parseNumber(years(), 'Years', { max: 1000 });
      return { ...doublingRate(input), input };
    } catch (err) {
      return err as Error;
    }
  });

  function compute(): CalcSection[] {
    const r = result();
    if (r instanceof Error) throw r;
    const off = Math.abs(r.estimate - r.exact);
    const offPct = (off / r.exact) * 100;
    if (mode() === 'years') {
      return [
        {
          rows: [
            { label: 'Rule of 72 estimate', value: `${formatNumber(r.estimate, 2)} years`, hint: `72 / ${formatNumber(r.input, 4)}` },
            { label: 'Exact answer', value: `${formatNumber(r.exact, 2)} years`, hint: 'ln 2 / ln(1 + rate), with growth compounded once a year.' },
            { label: 'Estimate is off by', value: `${formatNumber(off, 2)} years (${formatNumber(offPct, 1)}%)` },
          ],
        },
      ];
    }
    return [
      {
        rows: [
          { label: 'Rule of 72 estimate', value: `${formatNumber(r.estimate, 2)}% a year`, hint: `72 / ${formatNumber(r.input, 4)}` },
          { label: 'Exact answer', value: `${formatNumber(r.exact, 2)}% a year`, hint: '2^(1 / years) − 1, with growth compounded once a year.' },
          { label: 'Estimate is off by', value: `${formatNumber(off, 2)} points (${formatNumber(offPct, 1)}%)` },
        ],
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="rule-of-72" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="rule72" compute={compute}>
        <CalcModes label="What do you want to know?" value={mode()} onChange={setMode} options={MODES} />
        <div class="grid gap-4 sm:grid-cols-2">
          <Show
            when={mode() === 'years'}
            fallback={<CalcField id="rule72-years" label="Years" value={years()} onInput={setYears} inputMode="decimal" hint="How soon you want the money to double." />}
          >
            <CalcField id="rule72-rate" label="Yearly return (%)" value={rate()} onInput={setRate} inputMode="decimal" hint="Interest, growth or inflation rate." />
          </Show>
        </div>
      </CalcTool>
      <ToolContent route="rule-of-72" copy={copy} />
    </main>
  );
}
