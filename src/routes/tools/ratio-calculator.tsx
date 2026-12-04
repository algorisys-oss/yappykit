import { createSignal, Match, Switch } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CalcModes, CalcSelect } from '../../components/CalcExtras';
import { Preview } from '../previews/ratio-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { formatNumber, parseNumber } from '@core/calc/number';
import { simplifyRatio, splitByRatio } from '@core/maths/ratio';
import { parseRatio, scaleRatio, unitRatio } from '@core/maths/ratio-input';
import copy from '../../catalogue/ratio-calculator/copy';

type Mode = 'simplify' | 'scale' | 'share';

const MODES: ReadonlyArray<{ value: Mode; label: string }> = [
  { value: 'simplify', label: 'Simplify' },
  { value: 'scale', label: 'Scale up or down' },
  { value: 'share', label: 'Share a total' },
];

const join = (parts: readonly number[], digits = 4) => parts.map((p) => formatNumber(p, digits)).join(' : ');

/** Ratio Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('ratio-calculator', copy);
  const [mode, setMode] = createSignal<Mode>('simplify');
  const [ratio, setRatio] = createSignal('1920:1080');
  const [part, setPart] = createSignal('0');
  const [known, setKnown] = createSignal('1280');
  const [total, setTotal] = createSignal('1000');

  const parts = () => {
    try {
      return parseRatio(ratio());
    } catch {
      return [];
    }
  };

  function compute(): CalcSection[] | null {
    if (ratio().trim() === '') return null;
    const p = parseRatio(ratio());
    if (mode() === 'scale') {
      const index = Math.min(Number(part()), p.length - 1);
      const value = parseNumber(known(), 'the known value', { min: Number.MIN_VALUE });
      return [{ rows: [{ label: 'Scaled ratio', value: join(scaleRatio(p, index, value)) }], note: 'Every part is multiplied by the same number, so the shape stays the same.' }];
    }
    if (mode() === 'share') {
      const t = parseNumber(total(), 'the total', { min: 0 });
      const shares = splitByRatio(t, p);
      return [
        {
          rows: shares.map((s, i) => ({ label: `Part ${i + 1} (${formatNumber(p[i]!, 4)})`, value: formatNumber(s, 4) })),
          note: 'Shown to 4 decimal places. Rounding money to the cent can leave a cent over; give it to one part.',
        },
      ];
    }
    const sum = p.reduce((s, x) => s + x, 0);
    return [
      {
        rows: [
          { label: 'Simplest form', value: join(simplifyRatio(p)) },
          { label: 'As something to 1', value: join(unitRatio(p), 2) },
          { label: 'Share of the whole', value: p.map((x) => `${formatNumber((x / sum) * 100, 2)}%`).join(' : ') },
        ],
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="ratio-calculator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="ratio" compute={compute} empty="Type a ratio such as 16:9.">
        <CalcModes label="What do you want to do" value={mode()} onChange={setMode} options={MODES} />
        <CalcField id="ratio-input" label="Ratio" value={ratio()} onInput={setRatio} hint="Parts separated by colons, such as 16:9 or 2:3:5." />
        <Switch>
          <Match when={mode() === 'scale'}>
            <div class="grid gap-4 sm:grid-cols-2">
              <CalcSelect
                id="ratio-part"
                label="The part you know"
                value={part()}
                onChange={setPart}
                options={parts().map((x, i) => ({ value: String(i), label: `Part ${i + 1} (${formatNumber(x, 4)})` }))}
              />
              <CalcField id="ratio-known" label="Its value" value={known()} onInput={setKnown} inputMode="decimal" />
            </div>
          </Match>
          <Match when={mode() === 'share'}>
            <CalcField id="ratio-total" label="Total to share" value={total()} onInput={setTotal} inputMode="decimal" />
          </Match>
        </Switch>
      </CalcTool>
      <ToolContent route="ratio-calculator" copy={copy} />
    </main>
  );
}
