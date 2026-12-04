import { createSignal, Show, type JSX } from 'solid-js';
import CalcTool, { CalcField, type CalcRow, type CalcSection } from './CalcTool';
import { CalcModes, CurrencySelect, useCurrency } from './CalcExtras';
import { parseNumber, formatNumber } from '@core/calc/number';
import { formatMoney } from '@core/calc/money';
import { AD_METRICS, solveAdMetric, type AdMetricKey, type AdUnknown, type AdValues } from '@core/finance/ad-metrics';

/**
 * The body the five ad-metric calculators share (CPC, CPM, CTR, conversion rate,
 * ROAS). Each is one division, so the person picks the number they are missing
 * and fills in the other two; the field for the missing one is hidden rather
 * than left for them to guess at. Tool routes only: it imports CalcTool.
 */

/** How a part is typed and shown: an amount of money, a count, a percent, or a multiple. */
export type AdKind = 'money' | 'count' | 'percent' | 'times';

const PARTS: readonly AdUnknown[] = ['rate', 'amount', 'count'];

const SUFFIX: Record<AdKind, string> = { money: '', count: '', percent: ' (%)', times: ' (x)' };

export interface AdShow {
  money: (n: number) => string;
  value: (part: AdUnknown, n: number) => string;
}

export default function AdMetricTool(props: {
  id: string;
  metric: AdMetricKey;
  /**
   * The short name of each choice of "work out", e.g. rate: 'CPC', amount: 'Budget'.
   * Kept distinct from the field labels, so a label names one control only.
   */
  modes: Record<AdUnknown, string>;
  kinds: Record<AdUnknown, AdKind>;
  defaults: Record<AdUnknown, string>;
  hints?: Partial<Record<AdUnknown, string>>;
  /** A caveat under the answer. */
  note: string;
  /** Extra rows under the answer, e.g. a warning when clicks exceed impressions. */
  more?: (v: AdValues, find: AdUnknown, show: AdShow) => CalcRow[];
  /** Further sections, e.g. ROAS against a margin. */
  sections?: (v: AdValues, show: AdShow) => CalcSection[];
  /** Extra fields under the three. */
  children?: JSX.Element;
}) {
  const m = AD_METRICS[props.metric];
  const [currency, setCurrency] = useCurrency();
  const [find, setFind] = createSignal<AdUnknown>('rate');
  const [text, setText] = createSignal<Record<AdUnknown, string>>({ ...props.defaults });

  const label = (part: AdUnknown) => `${m[part]}${SUFFIX[props.kinds[part]]}`;
  const usesMoney = () => PARTS.some((p) => props.kinds[p] === 'money');

  const show: AdShow = {
    money: (n) => formatMoney(n, currency()),
    value: (part, n) => {
      const kind = props.kinds[part];
      if (kind === 'money') return formatMoney(n, currency());
      if (kind === 'percent') return `${formatNumber(n, 2)}%`;
      if (kind === 'times') return `${formatNumber(n, 2)}x`;
      return formatNumber(n, 0);
    },
  };

  function compute(): CalcSection[] {
    const f = find();
    const known: Partial<AdValues> = {};
    for (const p of PARTS) if (p !== f) known[p] = parseNumber(text()[p], label(p), { min: 0 });
    const v = solveAdMetric(props.metric, f, known);
    const answer: CalcRow = { label: m[f], value: show.value(f, v[f]) };
    // A solved count is an average, so 66.67 clicks is shown as 67 with the exact figure beside it.
    if (props.kinds[f] === 'count' && !Number.isInteger(v[f])) answer.hint = `Rounded from ${formatNumber(v[f], 2)}.`;
    const rows: CalcRow[] = [answer, ...PARTS.filter((p) => p !== f).map((p) => ({ label: m[p], value: show.value(p, v[p]) }))];
    if (props.more) rows.push(...props.more(v, f, show));
    return [{ rows, note: props.note }, ...(props.sections ? props.sections(v, show) : [])];
  }

  return (
    <CalcTool id={props.id} compute={compute}>
      <CalcModes label="Work out" value={find()} onChange={setFind} options={PARTS.map((p) => ({ value: p, label: props.modes[p] }))} />
      <div class="grid gap-4 sm:grid-cols-2">
        {PARTS.map((p) => (
          <Show when={find() !== p}>
            <CalcField
              id={`${props.id}-${p}`}
              label={label(p)}
              value={text()[p]}
              onInput={(value) => setText((t) => ({ ...t, [p]: value }))}
              inputMode="decimal"
              hint={props.hints?.[p]}
            />
          </Show>
        ))}
        {props.children}
        <Show when={usesMoney()}>
          <CurrencySelect id={`${props.id}-currency`} value={currency()} onChange={setCurrency} />
        </Show>
      </div>
    </CalcTool>
  );
}
