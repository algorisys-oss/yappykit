import { createEffect, createSignal, on, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import TableTool, { type TableCtx } from '../../components/TableTool';
import { ColumnSelect, Panel, quietButton, selectClass } from '../../components/CsvKit';
import { Preview } from '../previews/csv-chart';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { downloadBlob } from '../../lib/table-worker';
import { chartSvg, MAX_BARS, MAX_LINE_POINTS, type Measure, type Palette, type Series } from '@core/tabular/chart';
import { toNumber } from '@core/tabular/grid';
import copy from '../../catalogue/csv-chart/copy';

type Kind = 'bar' | 'line' | 'scatter';
type BarMeasure = 'count' | 'sum' | 'mean';

/** The theme's own colours, so the chart on the page follows light and dark. */
const TOKENS: Record<keyof Palette, string> = {
  fg: '--zen-color-foreground',
  muted: '--zen-color-muted-fg',
  grid: '--zen-color-border',
  mark: '--zen-color-primary',
  bg: '--zen-color-background',
};
const pagePalette = Object.fromEntries(Object.entries(TOKENS).map(([k, v]) => [k, `var(${v})`])) as unknown as Palette;

/** A saved file has no page around it, so the same tokens are resolved to colours first. */
function resolvedPalette(): Palette {
  const css = getComputedStyle(document.documentElement);
  return Object.fromEntries(Object.entries(TOKENS).map(([k, v]) => [k, css.getPropertyValue(v).trim() || '#888'])) as unknown as Palette;
}

const isNumeric = (rows: readonly string[][], c: number): boolean => {
  const filled = rows.map((r) => r[c] ?? '').filter((v) => v.trim() !== '');
  return filled.length > 0 && filled.filter((v) => toNumber(v) !== null).length / filled.length >= 0.8;
};

// Numbers that label a row rather than measure it: a total of order IDs or
// years is meaningless, so they are not offered as the default value.
const IDENTIFIER = /(^|[^a-z])(id|no|nr|num|number|code|zip|postcode|postal|phone|year)([^a-z]|$)/i;
const isIdentifier = (h: string) => IDENTIFIER.test(h) || /[a-z]Id$/.test(h);

/** The default value column: the first numeric one that is not an identifier, else the first numeric one. */
function measureColumn(rows: readonly string[][], headers: readonly string[]): number | null {
  const numeric = headers.map((_, c) => c).filter((c) => isNumeric(rows, c));
  return numeric.find((c) => !isIdentifier(headers[c] ?? '')) ?? numeric[0] ?? null;
}

function Chart(props: { ctx: TableCtx }) {
  const [kind, setKind] = createSignal<Kind>('bar');
  const [measure, setMeasure] = createSignal<BarMeasure>('sum');
  const [label, setLabel] = createSignal<number | null>(0);
  const [value, setValue] = createSignal<number | null>(null);
  const [series, setSeries] = createSignal<Series | null>(null);
  const [saveError, setSaveError] = createSignal('');

  const headers = () => props.ctx.opened().view.headers;

  // A new file: a text column for the categories and a number column for the values, when there are such.
  createEffect(
    on(
      () => props.ctx.opened(),
      (o) => {
        const firstNum = measureColumn(o.view.rows, o.view.headers);
        const text = o.view.headers.findIndex((_, c) => c !== firstNum && !isNumeric(o.view.rows, c));
        setLabel(text >= 0 ? text : 0);
        setValue(firstNum);
        setMeasure(firstNum === null ? 'count' : 'sum');
      },
    ),
  );

  const specMeasure = (): Measure => (kind() === 'bar' ? measure() : kind() === 'line' ? 'values' : 'pairs');
  const needsValue = () => specMeasure() !== 'count';

  createEffect(() => {
    props.ctx.opened();
    const l = label();
    const v = value();
    const m = specMeasure();
    if (l === null || (m !== 'count' && v === null)) return setSeries(null);
    void props.ctx.run({ op: 'chart', spec: { measure: m, label: l, value: m === 'count' ? null : v } }).then((r) => {
      if (r?.value.op === 'chart') setSeries(r.value.series);
    });
  });

  const title = () => {
    const l = headers()[label() ?? 0] ?? '';
    const v = value() === null ? '' : (headers()[value()!] ?? '');
    if (kind() === 'scatter') return `${v} against ${l}`;
    if (kind() === 'line') return `${v} by ${l}`;
    return measure() === 'count' ? `Rows by ${l}` : `${measure() === 'sum' ? 'Total' : 'Average'} ${v} by ${l}`;
  };
  const axes = () => {
    const l = headers()[label() ?? 0];
    const v = value() === null ? undefined : headers()[value()!];
    if (kind() === 'bar') return { x: measure() === 'count' ? 'Rows' : v, y: l };
    return { x: l, y: v };
  };
  const svg = (palette: Palette) => {
    const s = series();
    return s ? chartSvg(s, { kind: kind(), title: title(), palette, axes: axes() }) : '';
  };
  const fileStem = () => props.ctx.opened().name.replace(/\.[^.]+$/, '') || 'chart';

  function saveSvg() {
    downloadBlob(`${fileStem()}-chart.svg`, new Blob([svg(resolvedPalette())], { type: 'image/svg+xml' }));
  }

  function savePng() {
    setSaveError('');
    const text = svg(resolvedPalette());
    const size = /viewBox="0 0 (\d+) (\d+)"/.exec(text);
    const [w, h] = size ? [Number(size[1]), Number(size[2])] : [640, 360];
    const img = new Image();
    const url = URL.createObjectURL(new Blob([text], { type: 'image/svg+xml' }));
    img.onload = () => {
      // Twice the size, so the picture stays sharp on a high-density screen or a slide.
      const canvas = document.createElement('canvas');
      canvas.width = w * 2;
      canvas.height = h * 2;
      const g = canvas.getContext('2d');
      URL.revokeObjectURL(url);
      if (!g) return setSaveError('This browser could not draw the picture. Save it as SVG instead.');
      g.scale(2, 2);
      g.drawImage(img, 0, 0, w, h);
      canvas.toBlob((b) => (b ? downloadBlob(`${fileStem()}-chart.png`, b) : setSaveError('This browser could not save a PNG. Save it as SVG instead.')), 'image/png');
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setSaveError('This browser could not draw the picture. Save it as SVG instead.');
    };
    img.src = url;
  }

  return (
    <div class="space-y-6">
      <Panel>
        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label class="mb-1 block text-sm font-medium" for="chart-kind">
              Chart
            </label>
            <select id="chart-kind" class={selectClass} value={kind()} onChange={(e) => setKind(e.currentTarget.value as Kind)}>
              <option value="bar">Bar: a total for each category</option>
              <option value="line">Line: values in file order</option>
              <option value="scatter">Scatter: one number against another</option>
            </select>
          </div>
          <Show when={kind() === 'bar'}>
            <div>
              <label class="mb-1 block text-sm font-medium" for="chart-measure">
                Bar length
              </label>
              <select id="chart-measure" class={selectClass} value={measure()} onChange={(e) => setMeasure(e.currentTarget.value as BarMeasure)}>
                <option value="count">Number of rows</option>
                <option value="sum">Sum of a column</option>
                <option value="mean">Average of a column</option>
              </select>
            </div>
          </Show>
          <ColumnSelect
            id="chart-label"
            label={kind() === 'bar' ? 'Categories' : kind() === 'line' ? 'Labels along the bottom' : 'Across (x)'}
            headers={headers()}
            value={label()}
            onChange={setLabel}
          />
          <Show when={needsValue()}>
            <ColumnSelect
              id="chart-value"
              label={kind() === 'scatter' ? 'Up (y)' : 'Values'}
              headers={headers()}
              value={value()}
              onChange={setValue}
              none="Pick a column"
            />
          </Show>
        </div>
      </Panel>

      <Show when={series()} fallback={<Show when={needsValue() && value() === null}><p class="text-sm text-muted">Pick the column that holds the numbers.</p></Show>}>
        {(s) => (
          <div class="space-y-3">
            {/* chartSvg escapes every label it writes, so the file's text cannot inject markup. */}
            <div class="max-w-full overflow-x-auto rounded border border-border [&>svg]:block [&>svg]:h-auto [&>svg]:max-w-full" innerHTML={svg(pagePalette)} />
            <Show when={s().skipped > 0}>
              <p class="m-0 text-sm text-muted">
                {s().skipped.toLocaleString('en')} {s().skipped === 1 ? 'row was' : 'rows were'} left out because {kind() === 'scatter' ? 'a cell was' : 'its value was'} not a number.
              </p>
            </Show>
            <Show when={kind() === 'bar' && s().points.some((p) => p.label.startsWith('Other ('))}>
              <p class="m-0 text-sm text-muted">Only the largest {MAX_BARS - 1} categories get their own bar; the rest are added up as Other.</p>
            </Show>
            <Show when={kind() !== 'bar' && s().points.length === MAX_LINE_POINTS}>
              <p class="m-0 text-sm text-muted">There are more than {MAX_LINE_POINTS.toLocaleString('en')} points, so an even sample of {MAX_LINE_POINTS.toLocaleString('en')} is drawn.</p>
            </Show>
            <div class="flex flex-wrap gap-2">
              <button type="button" class={quietButton} onClick={savePng}>
                Save PNG
              </button>
              <button type="button" class={quietButton} onClick={saveSvg}>
                Save SVG
              </button>
            </div>
            <Show when={saveError()}>
              <p class="m-0 text-sm text-fg" role="alert">
                {saveError()}
              </p>
            </Show>
          </div>
        )}
      </Show>
    </div>
  );
}

/** CSV Charts (English only; see src/catalogue). */
export default function Tool() {
  useSeo('csv-chart', copy);
  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="csv-chart" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <TableTool id="csv-chart" tool="csv-chart">
        {(ctx) => <Chart ctx={ctx} />}
      </TableTool>
      <ToolContent route="csv-chart" copy={copy} />
    </main>
  );
}
