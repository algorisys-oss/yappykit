import { createMemo, createSignal, Show } from 'solid-js';
import CalcTool, { CalcField, type CalcSection } from './CalcTool';
import { CalcSelect } from './CalcExtras';
import { convertAll, formatConverted, quantityById, type QuantityId } from '@core/units/units';
import { readAmount } from '@core/units/amount';

/**
 * The shared body of the unit converters (length, weight, temperature and the
 * rest, and the all-in-one Unit Converter): one box for the amount, and below
 * it the amount in every unit of its kind at once, each with a Copy button.
 *
 * A unit typed into the box ("6 ft") wins over the list, and the lists follow
 * it, so what the controls show always matches what was converted. Picking from
 * a list drops the typed unit, so the list can never be silently ignored.
 *
 * Imports zen through CalcTool, so only tool routes may import it.
 */

interface Group {
  title: string;
  ids: readonly string[];
  note?: string;
}

/** How each kind's units are split on the page. A kind not listed is one plain list. */
const GROUPS: Partial<Record<QuantityId, readonly Group[]>> = {
  length: [
    { title: 'Metric', ids: ['mm', 'cm', 'm', 'km'] },
    { title: 'Imperial and US', ids: ['in', 'ft', 'yd', 'mi'] },
    { title: 'At sea and in the air', ids: ['nmi'] },
  ],
  mass: [
    { title: 'Metric', ids: ['mg', 'g', 'kg', 't'] },
    { title: 'Imperial and US', ids: ['oz', 'lb', 'st', 'ton-us', 'ton-uk'] },
  ],
  volume: [
    { title: 'Metric', ids: ['ml', 'l', 'm3'] },
    { title: 'US customary', ids: ['tsp-us', 'tbsp-us', 'floz-us', 'cup-us', 'pt-us', 'qt-us', 'gal-us'] },
    { title: 'Imperial (UK)', ids: ['floz-uk', 'pt-uk', 'gal-uk'] },
    { title: 'Cubic inches and feet', ids: ['in3', 'ft3'] },
  ],
  area: [
    { title: 'Metric', ids: ['cm2', 'm2', 'ha', 'km2'] },
    { title: 'Imperial and US', ids: ['in2', 'ft2', 'yd2', 'acre', 'mi2'] },
  ],
  data: [
    { title: 'Bits and bytes', ids: ['bit', 'byte'] },
    {
      title: 'Decimal: kB, MB, GB, TB (powers of 1000)',
      ids: ['kb', 'mb', 'gb', 'tb'],
      note: 'Drive makers, network speeds and macOS count in these.',
    },
    {
      title: 'Binary: KiB, MiB, GiB, TiB (powers of 1024)',
      ids: ['kib', 'mib', 'gib', 'tib'],
      note: 'RAM is sized in these. Windows File Explorer shows these values but labels them KB, MB, GB and TB.',
    },
  ],
};

/** A caveat that belongs to a whole kind, shown under its last group. */
const NOTES: Partial<Record<QuantityId, string>> = {
  temperature: 'These are temperatures, not differences. A rise of 10 °C is a rise of 18 °F, not 50 °F.',
  volume: 'US and imperial units share names but not sizes. A US gallon is 3.785 litres and an imperial gallon 4.546.',
  mass: 'A US ton is 2,000 lb, an imperial ton 2,240 lb, and a metric tonne 1,000 kg.',
  speed: 'A knot is one nautical mile, 1,852 metres, per hour.',
  time: 'A year here is 365.25 days, the average with leap years. Months are left out because their length varies.',
};

/** What to put in the hint, so a visitor sees that units can be typed. */
const EXAMPLES: Record<QuantityId, string> = {
  length: '6 ft',
  mass: '150 lb',
  volume: '2 cups',
  area: '1 acre',
  speed: '60 mph',
  temperature: '98.6 °F',
  data: '1.5 GiB',
  time: '90 min',
};

export default function UnitConvertTool(props: {
  /** Prefix for element ids. */
  id: string;
  /** One kind for a single converter; several for the all-in-one page, the first picked at the start. */
  quantities: readonly QuantityId[];
  /** The amount in the box when the page opens. */
  initial: string;
}) {
  const first = props.quantities[0]!;
  const [text, setText] = createSignal(props.initial);
  const [kind, setKind] = createSignal<QuantityId>(first);
  const [unit, setUnit] = createSignal(quantityById(first).defaults[0]);

  const read = () => readAmount(text(), { quantities: props.quantities, prefer: kind(), unit: unit() });
  /** The amount when the box reads cleanly, for the lists to follow a typed unit. */
  const amount = createMemo(() => {
    try {
      return read();
    } catch {
      return null;
    }
  });
  const shownKind = () => amount()?.quantity ?? kind();
  const shownUnit = () => {
    const a = amount();
    return a?.typedUnit ? a.unit : unit();
  };
  const dropTypedUnit = () => {
    const a = amount();
    if (a?.typedUnit) setText(a.number);
  };

  function pickKind(q: QuantityId) {
    dropTypedUnit();
    setKind(q);
    setUnit(quantityById(q).defaults[0]);
  }

  function pickUnit(u: string) {
    dropTypedUnit();
    setKind(shownKind());
    setUnit(u);
  }

  function compute(): CalcSection[] | null {
    const a = read();
    if (!a) return null;
    const all = convertAll(a.value, a.quantity, a.unit);
    const q = quantityById(a.quantity);
    const groups = GROUPS[a.quantity] ?? [{ title: '', ids: q.units.map((u) => u.id) }];
    const sections: CalcSection[] = groups.map((g) => ({
      ...(g.title ? { title: g.title } : props.quantities.length > 1 ? { title: q.name } : {}),
      rows: all
        .filter((r) => g.ids.includes(r.unit.id))
        .map((r) => ({
          label: `${r.unit.name} (${r.unit.symbol})`,
          value: formatConverted(r.value),
          ...(r.unit.id === a.unit ? { hint: 'The unit you converted from.' } : {}),
        })),
      ...(g.note ? { note: g.note } : {}),
    }));
    const note = NOTES[a.quantity];
    if (note) {
      const last = sections[sections.length - 1]!;
      last.note = last.note ? `${last.note} ${note}` : note;
    }
    return sections;
  }

  return (
    <CalcTool id={props.id} compute={compute} empty="Type an amount to see it in every unit.">
      <CalcField
        id={`${props.id}-value`}
        label="Value"
        value={text()}
        onInput={setText}
        inputMode="text"
        hint={`A number, or a number and a unit such as ${EXAMPLES[shownKind()]}. A unit you type wins over the list.`}
      />
      <div class={props.quantities.length > 1 ? 'grid gap-4 sm:grid-cols-2' : ''}>
        <Show when={props.quantities.length > 1}>
          <CalcSelect
            id={`${props.id}-kind`}
            label="Measure"
            value={shownKind()}
            onChange={pickKind}
            options={props.quantities.map((id) => ({ value: id, label: quantityById(id).name }))}
          />
        </Show>
        <CalcSelect
          id={`${props.id}-unit`}
          label="From unit"
          value={shownUnit()}
          onChange={pickUnit}
          options={quantityById(shownKind()).units.map((u) => ({ value: u.id, label: `${u.name} (${u.symbol})` }))}
        />
      </div>
    </CalcTool>
  );
}
