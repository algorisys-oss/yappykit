import { createSignal } from 'solid-js';
import { Switch } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import GenerateTool, { Gate, type GeneratedOutput } from '../../components/GenerateTool';
import { CalcField } from '../../components/CalcTool';
import { CalcSelect } from '../../components/CalcExtras';
import { Preview } from '../previews/random-number';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseNumber } from '@core/calc/number';
import { MAX_COUNT, randomIntegers } from '@core/generate/random-number';
import copy from '../../catalogue/random-number/copy';

type Order = 'none' | 'asc' | 'desc';

const ORDERS: ReadonlyArray<{ value: Order; label: string }> = [
  { value: 'none', label: 'In the order drawn' },
  { value: 'asc', label: 'Smallest first' },
  { value: 'desc', label: 'Largest first' },
];

/** Random Number Generator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('random-number', copy);
  const [min, setMin] = createSignal('1');
  const [max, setMax] = createSignal('100');
  const [count, setCount] = createSignal('1');
  const [unique, setUnique] = createSignal(false);
  const [order, setOrder] = createSignal<Order>('none');

  function generate(): GeneratedOutput[] {
    const lo = parseNumber(min(), 'Lowest', { integer: true });
    const hi = parseNumber(max(), 'Highest', { integer: true });
    const n = parseNumber(count(), 'How many', { integer: true, min: 1, max: MAX_COUNT });
    const numbers = randomIntegers({ min: lo, max: hi, count: n, unique: unique(), sort: order() });
    const span = hi - lo + 1;
    const note = `${n.toLocaleString('en')} drawn from ${span.toLocaleString('en')} whole ${span === 1 ? 'number' : 'numbers'}, ${lo} to ${hi}, each equally likely${unique() ? ', no repeats' : ''}.`;
    return [
      {
        label: n === 1 ? 'Random number' : `${n.toLocaleString('en')} random numbers`,
        text: numbers.join('\n'),
        filename: n === 1 ? undefined : 'random-numbers.txt',
        rows: n === 1 ? 1 : Math.min(n, 12),
        notes: [note],
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="random-number" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <Gate tool="random-number">
        <GenerateTool
          id="random-number"
          generate={generate}
          regenerateLabel="Draw again"
          footnote="Drawn on this device with its secure random generator. Nothing is uploaded."
        >
          <div class="grid gap-4 sm:grid-cols-3">
            <CalcField id="random-number-min" label="Lowest" value={min()} onInput={setMin} inputMode="numeric" />
            <CalcField id="random-number-max" label="Highest" value={max()} onInput={setMax} inputMode="numeric" />
            <CalcField id="random-number-count" label="How many" value={count()} onInput={setCount} inputMode="numeric" hint={`Up to ${MAX_COUNT.toLocaleString('en')}.`} />
          </div>
          <div class="grid items-end gap-4 sm:grid-cols-2">
            <label class="flex min-h-11 items-center gap-3 text-sm text-fg">
              <Switch checked={unique()} onChange={setUnique} />
              No repeats
            </label>
            <CalcSelect id="random-number-order" label="Order" value={order()} onChange={setOrder} options={ORDERS} />
          </div>
        </GenerateTool>
      </Gate>
      <ToolContent route="random-number" copy={copy} />
    </main>
  );
}
