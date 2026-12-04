import { createSignal, Match, Show, Switch } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CalcModes, CalcTable } from '../../components/CalcExtras';
import { Preview } from '../previews/grid-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { formatNumber, parseNumber } from '@core/calc/number';
import { columnGrid, columnGridCss, snapToGrid, type ColumnSpec } from '@core/css/grid-columns';
import copy from '../../catalogue/grid-calculator/copy';

type Mode = 'columns' | 'snap';

const MODES: ReadonlyArray<{ value: Mode; label: string }> = [
  { value: 'columns', label: 'Column grid' },
  { value: 'snap', label: 'Snap a size' },
];

const px = (n: number) => `${formatNumber(n, 3)}px`;

/** 8px Grid Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('grid-calculator', copy);
  const [mode, setMode] = createSignal<Mode>('columns');
  const [unit, setUnit] = createSignal('8');
  const [value, setValue] = createSignal('13');
  const [container, setContainer] = createSignal('1200');
  const [columns, setColumns] = createSignal('12');
  const [gutter, setGutter] = createSignal('24');
  const [margin, setMargin] = createSignal('0');

  const grid = () => parseNumber(unit(), 'Grid', { min: 0.5, max: 1000 });

  const spec = (): ColumnSpec => ({
    container: parseNumber(container(), 'Container width', { min: 1, max: 100000 }),
    columns: parseNumber(columns(), 'Columns', { min: 1, max: 48, integer: true }),
    gutter: parseNumber(gutter(), 'Gutter', { min: 0, max: 10000 }),
    margin: parseNumber(margin(), 'Side margin', { min: 0, max: 10000 }),
  });

  /** Column widths for the span table, or null while the form has an error. */
  const spans = () => {
    if (mode() !== 'columns') return null;
    try {
      const s = spec();
      return { gutter: s.gutter, spans: columnGrid({ ...s, unit: grid() }).spans };
    } catch {
      return null;
    }
  };

  function compute(): CalcSection[] | null {
    const g = grid();
    if (mode() === 'snap') {
      const n = parseNumber(value(), 'Size');
      const s = snapToGrid(n, g);
      return [
        {
          title: `${px(n)} on a ${px(g)} grid`,
          rows: s.onGrid
            ? [{ label: 'Already on the grid', value: px(n), hint: `${formatNumber(n / g, 3)} grid units.` }]
            : [
                { label: 'Nearest', value: px(s.nearest) },
                { label: 'Next down', value: px(s.below) },
                { label: 'Next up', value: px(s.above) },
              ],
        },
      ];
    }
    const s = spec();
    const c = columnGrid({ ...s, unit: g });
    const at = (x: { container: number; column: number }) => ({ value: px(x.container), hint: `Columns of ${px(x.column)}.` });
    const rows = [
      {
        label: 'Column width',
        value: px(c.column),
        hint: c.onGrid ? `On the ${px(g)} grid.` : `Not a whole number of ${px(g)} units.`,
      },
      { label: 'Content width', value: px(c.content), hint: 'The container less both side margins.' },
    ];
    if (!c.onGrid) {
      if (c.smaller) rows.push({ label: 'Nearest container below', ...at(c.smaller) });
      rows.push({ label: 'Nearest container above', ...at(c.larger) });
    }
    return [
      { title: `${s.columns} columns in ${px(s.container)}`, rows },
      { title: 'CSS', rows: [{ label: 'Grid container', value: columnGridCss(s) }], note: 'Children span columns with grid-column: span 4, and so on.' },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="grid-calculator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="grid" compute={compute}>
        <CalcModes label="What do you want to work out?" value={mode()} onChange={setMode} options={MODES} />
        <Switch>
          <Match when={mode() === 'columns'}>
            <div class="grid gap-4 sm:grid-cols-2">
              <CalcField id="grid-container" label="Container width (px)" value={container()} onInput={setContainer} inputMode="decimal" />
              <CalcField id="grid-columns" label="Columns" value={columns()} onInput={setColumns} inputMode="numeric" />
              <CalcField id="grid-gutter" label="Gutter (px)" value={gutter()} onInput={setGutter} inputMode="decimal" hint="The gap between two columns." />
              <CalcField id="grid-margin" label="Side margin (px)" value={margin()} onInput={setMargin} inputMode="decimal" hint="Inside the container, on each side." />
              <CalcField id="grid-unit" label="Grid (px)" value={unit()} onInput={setUnit} inputMode="decimal" hint="8 for the 8-point grid." />
            </div>
          </Match>
          <Match when={mode() === 'snap'}>
            <div class="grid gap-4 sm:grid-cols-2">
              <CalcField id="grid-value" label="Size (px)" value={value()} onInput={setValue} inputMode="decimal" />
              <CalcField id="grid-unit-snap" label="Grid (px)" value={unit()} onInput={setUnit} inputMode="decimal" hint="8 for the 8-point grid." />
            </div>
          </Match>
        </Switch>
      </CalcTool>
      <Show when={spans()}>
        {(s) => (
          <CalcTable
            id="grid-spans"
            caption="Width when an element spans several columns"
            headers={['Columns', 'Width']}
            rows={s().spans.map((w, i) => [String(i + 1), px(w)])}
          />
        )}
      </Show>
      <ToolContent route="grid-calculator" copy={copy} />
    </main>
  );
}
