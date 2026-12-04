import { createMemo, createSignal, Index, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CalcSelect, CalcTable, CurrencySelect, useCurrency } from '../../components/CalcExtras';
import { Button } from '../../lib/zen';
import { Preview } from '../previews/unit-price';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseNumber, formatNumber } from '@core/calc/number';
import { formatMoney } from '@core/calc/money';
import { comparePacks, UNITS, type Comparison } from '@core/finance/unit-price';
import copy from '../../catalogue/unit-price/copy';

interface PackText {
  price: string;
  size: string;
  unit: string;
}

const MAX_PACKS = 8;
const UNIT_OPTIONS = UNITS.map((u) => ({ value: u.id, label: u.label }));
/** Shelf labels quote weight and volume per 100 g or 100 ml as well as per kg or litre. */
const SMALL: Record<string, string> = { kg: '100 g', l: '100 ml' };
const BASE_NAME: Record<string, string> = { kg: 'kg', l: 'litre', piece: 'piece' };

/** Unit Price Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('unit-price', copy);
  const [currency, setCurrency] = useCurrency();
  const [packs, setPacks] = createSignal<PackText[]>([
    { price: '3.50', size: '500', unit: 'g' },
    { price: '6', size: '1', unit: 'kg' },
  ]);
  const money = (x: number) => formatMoney(x, currency());
  const edit = (i: number, patch: Partial<PackText>) => setPacks((l) => l.map((p, j) => (j === i ? { ...p, ...patch } : p)));

  const result = createMemo((): Comparison | Error => {
    try {
      return comparePacks(
        packs().map((p, i) => ({
          price: parseNumber(p.price, `Pack ${i + 1} price`, { min: 0 }),
          size: parseNumber(p.size, `Pack ${i + 1} size`, { min: 0 }),
          unit: p.unit,
        })),
      );
    } catch (err) {
      return err as Error;
    }
  });

  function compute(): CalcSection[] {
    const r = result();
    if (r instanceof Error) throw r;
    const per = BASE_NAME[r.base]!;
    const best = r.packs[r.cheapest]!;
    const names = r.tied.map((i) => `Pack ${i + 1}`);
    const bestLabel = names.length > 1 ? `${names.join(' and ')} (tied)` : names[0]!;
    return [
      {
        rows: [
          { label: 'Best value', value: bestLabel, hint: `${money(best.perBase)} per ${per}.` },
          ...r.packs.map((p, i) => ({
            label: `Pack ${i + 1}`,
            value: `${money(p.perBase)} per ${per}`,
            hint: r.tied.includes(i) ? 'The lowest price per unit.' : `${formatNumber(p.overBestPct, 2)}% dearer per ${per} than ${names[0]!.toLowerCase()}.`,
          })),
        ],
        note: 'Cheaper per unit is only a saving if you use it all before it spoils or expires.',
      },
    ];
  }

  const rows = () => {
    const r = result();
    if (r instanceof Error) return null;
    const small = SMALL[r.base];
    return r.packs.map((p, i) => [
      `Pack ${i + 1}`,
      money(p.perBase),
      ...(small ? [money(p.perBase / 10)] : []),
      r.tied.includes(i) ? 'Best' : `+${formatNumber(p.overBestPct, 1)}%`,
    ]);
  };
  const headers = () => {
    const r = result();
    const base = r instanceof Error ? 'kg' : r.base;
    return ['Pack', `Per ${BASE_NAME[base]}`, ...(SMALL[base] ? [`Per ${SMALL[base]}`] : []), 'Compared with best'];
  };

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="unit" compute={compute}>
        <Index each={packs()}>
          {(p, i) => (
            <fieldset class="m-0 grid gap-4 border-0 p-0 sm:grid-cols-3">
              <legend class="mb-2 p-0 text-sm font-bold">Pack {i + 1}</legend>
              <CalcField id={`unit-price-${i}`} label={`Pack ${i + 1} price`} value={p().price} onInput={(v) => edit(i, { price: v })} inputMode="decimal" />
              <CalcField id={`unit-size-${i}`} label={`Pack ${i + 1} size`} value={p().size} onInput={(v) => edit(i, { size: v })} inputMode="decimal" />
              <CalcSelect id={`unit-unit-${i}`} label={`Pack ${i + 1} unit`} value={p().unit} onChange={(v) => edit(i, { unit: v })} options={UNIT_OPTIONS} />
            </fieldset>
          )}
        </Index>
        <div class="flex flex-wrap gap-2">
          <Button onClick={() => setPacks((l) => [...l, { price: '', size: '', unit: l[l.length - 1]?.unit ?? 'g' }])} disabled={packs().length >= MAX_PACKS}>
            Add a pack
          </Button>
          <Button onClick={() => setPacks((l) => l.slice(0, -1))} disabled={packs().length <= 1}>
            Remove the last pack
          </Button>
        </div>
        <div class="grid gap-4 sm:grid-cols-2">
          <CurrencySelect id="unit-currency" value={currency()} onChange={setCurrency} />
        </div>
      </CalcTool>
      <Show when={rows()}>{(r) => <CalcTable id="unit-table" caption="Price per unit" headers={headers()} rows={r()} />}</Show>
      <ToolContent route="unit-price" copy={copy} />
    </main>
  );
}
