/**
 * A bar, line or scatter chart from a table, drawn as an SVG string.
 *
 * Two steps, so each can be tested alone: buildSeries turns columns into
 * labelled numbers, and chartSvg draws them. No chart library: one series,
 * one axis, thin marks and a recessive grid is a few dozen lines.
 *
 * Colours come in as a palette, never as literals. The page passes the theme's
 * CSS variables so the chart follows light and dark; a download passes the
 * same variables resolved to colours, because a saved SVG has no page around
 * it to resolve them.
 */
import { isBlank, toNumber, type Grid } from './grid';

/**
 * count: rows per label. sum/mean: a value column per label. values: one point
 * per row, in file order. pairs: as values, but the label column must hold a
 * number too, for a scatter.
 */
export type Measure = 'count' | 'sum' | 'mean' | 'values' | 'pairs';

export interface SeriesSpec {
  measure: Measure;
  label: number;
  value: number | null;
}

export interface Series {
  points: { label: string; value: number }[];
  /** Rows left out because their value was not a number. */
  skipped: number;
}

export const MAX_BARS = 20;
/** A line with more points than this is unreadable as points; it is thinned evenly. */
export const MAX_LINE_POINTS = 1000;
const BLANK = '(blank)';

export function buildSeries(grid: Grid, spec: SeriesSpec, maxBars = MAX_BARS): Series {
  let skipped = 0;
  const valueOf = (row: string[]) => (spec.value === null ? null : toNumber(row[spec.value] ?? ''));
  const labelOf = (row: string[]) => {
    const l = (row[spec.label] ?? '').trim();
    return l || BLANK;
  };

  if (spec.measure === 'values' || spec.measure === 'pairs') {
    const points: Series['points'] = [];
    for (const row of grid.rows) {
      const v = valueOf(row);
      if (v === null || (spec.measure === 'pairs' && toNumber(row[spec.label] ?? '') === null)) {
        if (!row.every(isBlank)) skipped++;
        continue;
      }
      points.push({ label: labelOf(row), value: v });
    }
    if (points.length <= MAX_LINE_POINTS) return { points, skipped };
    const step = points.length / MAX_LINE_POINTS;
    return { points: Array.from({ length: MAX_LINE_POINTS }, (_, i) => points[Math.floor(i * step)]!), skipped };
  }

  const acc = new Map<string, { sum: number; n: number }>();
  for (const row of grid.rows) {
    if (row.every(isBlank)) continue;
    let v = 1;
    if (spec.measure !== 'count') {
      const n = valueOf(row);
      if (n === null) {
        skipped++;
        continue;
      }
      v = n;
    }
    const key = labelOf(row);
    const a = acc.get(key) ?? { sum: 0, n: 0 };
    a.sum += v;
    a.n += 1;
    acc.set(key, a);
  }
  const all = [...acc].map(([label, a]) => ({ label, value: spec.measure === 'mean' ? a.sum / a.n : a.sum, n: a.n }));
  all.sort((p, q) => q.value - p.value);
  if (all.length <= maxBars) return { points: all.map(({ label, value }) => ({ label, value })), skipped };
  const shown = all.slice(0, maxBars - 1).map(({ label, value }) => ({ label, value }));
  const rest = all.slice(maxBars - 1);
  // An average of averages would be wrong, so Other is the mean of its rows.
  const restN = rest.reduce((s, p) => s + p.n, 0);
  const restSum = rest.reduce((s, p) => s + (spec.measure === 'mean' ? p.value * p.n : p.value), 0);
  shown.push({ label: `Other (${rest.length})`, value: spec.measure === 'mean' ? restSum / restN : restSum });
  return { points: shown, skipped };
}

/** Axis ticks stepping by 1, 2 or 5 times a power of ten, always including zero's side. */
export function niceTicks(min: number, max: number, target = 6): number[] {
  const lo = Math.min(0, min);
  const hi = Math.max(0, max);
  if (hi === lo) return [0, 1];
  const raw = (hi - lo) / target;
  const mag = 10 ** Math.floor(Math.log10(raw));
  // The finest step that keeps the tick count near the target.
  const step = [1, 2, 5, 10].map((m) => m * mag).find((s) => (hi - lo) / s <= target + 1)!;
  const start = Math.floor(lo / step) * step;
  const out: number[] = [];
  for (let t = start; t < hi + step - step / 1e6; t += step) out.push(Number(t.toPrecision(12)));
  return out;
}

export interface Palette {
  fg: string;
  muted: string;
  grid: string;
  mark: string;
  bg: string;
}

export interface ChartOptions {
  kind: 'bar' | 'line' | 'scatter';
  title: string;
  palette: Palette;
  /** Axis titles: x runs along the bottom (the values, for bars), y up the side. */
  axes?: { x?: string; y?: string };
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fmt = (n: number) => n.toLocaleString('en', { maximumFractionDigits: 2 });
const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
const FONT = 'font-family="system-ui, sans-serif"';
const W = 640;

function frame(h: number, o: ChartOptions, body: string): string {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${h}" width="${W}" height="${h}" role="img" aria-label="${esc(o.title)}" ${FONT}>` +
    `<rect width="${W}" height="${h}" fill="${o.palette.bg}"/>` +
    `<text x="16" y="28" font-size="15" font-weight="600" fill="${o.palette.fg}">${esc(cut(o.title, 70))}</text>` +
    body +
    `</svg>`
  );
}

function xTitle(o: ChartOptions, cx: number, y: number): string {
  const t = o.axes?.x;
  return t ? `<text x="${cx}" y="${y}" font-size="12" text-anchor="middle" fill="${o.palette.fg}">${esc(cut(t, 60))}</text>` : '';
}

function yTitle(o: ChartOptions, cy: number): string {
  const t = o.axes?.y;
  return t
    ? `<text x="0" y="0" transform="translate(16 ${cy}) rotate(-90)" font-size="12" text-anchor="middle" fill="${o.palette.fg}">${esc(cut(t, 40))}</text>`
    : '';
}

function bars(series: Series, o: ChartOptions): string {
  const p = o.palette;
  const row = 28;
  const top = 64;
  const left = 150;
  const right = W - 56;
  const h = top + series.points.length * row + 16 + (o.axes?.x ? 20 : 0);
  const plotBottom = top + series.points.length * row;
  const values = series.points.map((pt) => pt.value);
  const ticks = niceTicks(Math.min(...values), Math.max(...values), 5);
  const lo = ticks[0]!;
  const hi = ticks[ticks.length - 1]!;
  const x = (v: number) => left + ((v - lo) / (hi - lo)) * (right - left);
  let out = '';
  for (const t of ticks) {
    out += `<line x1="${x(t)}" y1="${top - 8}" x2="${x(t)}" y2="${plotBottom}" stroke="${p.grid}" stroke-width="1"/>`;
    out += `<text x="${x(t)}" y="${top - 14}" font-size="11" text-anchor="middle" fill="${p.muted}">${fmt(t)}</text>`;
  }
  series.points.forEach((pt, i) => {
    const y = top + i * row;
    const bh = row - 8;
    const x0 = x(0);
    const x1 = x(pt.value);
    const len = Math.abs(x1 - x0);
    const r = Math.min(4, len, bh / 2);
    const dir = x1 >= x0 ? 1 : -1;
    // Square at the baseline, rounded at the data end.
    const d =
      `M${x0} ${y + 4}h${dir * (len - r)}a${r} ${r} 0 0 ${dir > 0 ? 1 : 0} ${dir * r} ${r}` +
      `v${bh - 2 * r}a${r} ${r} 0 0 ${dir > 0 ? 1 : 0} ${-dir * r} ${r}h${-dir * (len - r)}z`;
    out += `<path class="mark" d="${d}" fill="${p.mark}"><title>${esc(pt.label)}: ${fmt(pt.value)}</title></path>`;
    out += `<text x="${left - 8}" y="${y + row / 2 + 4}" font-size="12" text-anchor="end" fill="${p.fg}">${esc(cut(pt.label, 22))}</text>`;
    const vx = dir > 0 ? Math.max(x1, x0) + 6 : Math.min(x1, x0) - 6;
    out += `<text x="${vx}" y="${y + row / 2 + 4}" font-size="11" text-anchor="${dir > 0 ? 'start' : 'end'}" fill="${p.muted}">${fmt(pt.value)}</text>`;
  });
  // Bars lie on their side: the values run along the bottom and the categories down the left.
  out += xTitle(o, (left + right) / 2, plotBottom + 22);
  if (o.axes?.y) out += `<text x="${left - 8}" y="${top - 14}" font-size="12" font-weight="600" text-anchor="end" fill="${p.fg}">${esc(cut(o.axes.y, 22))}</text>`;
  return frame(h, o, out);
}

function line(series: Series, o: ChartOptions): string {
  const p = o.palette;
  const h = o.axes?.x ? 360 : 340;
  const top = 56;
  const bottom = 296;
  const left = o.axes?.y ? 80 : 64;
  const right = W - 24;
  const pts = series.points;
  const values = pts.map((pt) => pt.value);
  const ticks = niceTicks(Math.min(...values), Math.max(...values), 5);
  const lo = ticks[0]!;
  const hi = ticks[ticks.length - 1]!;
  const y = (v: number) => bottom - ((v - lo) / (hi - lo)) * (bottom - top);
  const x = (i: number) => (pts.length === 1 ? (left + right) / 2 : left + (i / (pts.length - 1)) * (right - left));
  let out = '';
  for (const t of ticks) {
    out += `<line x1="${left}" y1="${y(t)}" x2="${right}" y2="${y(t)}" stroke="${p.grid}" stroke-width="1"/>`;
    out += `<text x="${left - 8}" y="${y(t) + 4}" font-size="11" text-anchor="end" fill="${p.muted}">${fmt(t)}</text>`;
  }
  // About six labels along the bottom, whatever the point count.
  const every = Math.max(1, Math.ceil(pts.length / 6));
  pts.forEach((pt, i) => {
    if (i % every === 0)
      out += `<text x="${x(i)}" y="${bottom + 20}" font-size="11" text-anchor="middle" fill="${p.muted}">${esc(cut(pt.label, 12))}</text>`;
  });
  out += xTitle(o, (left + right) / 2, bottom + 42) + yTitle(o, (top + bottom) / 2);
  const coords = pts.map((pt, i) => `${x(i).toFixed(1)},${y(pt.value).toFixed(1)}`).join(' ');
  out += `<polyline points="${coords}" fill="none" stroke="${p.mark}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
  if (pts.length <= 60) {
    pts.forEach((pt, i) => {
      out += `<circle cx="${x(i).toFixed(1)}" cy="${y(pt.value).toFixed(1)}" r="4" fill="${p.mark}" stroke="${p.bg}" stroke-width="2"><title>${esc(pt.label)}: ${fmt(pt.value)}</title></circle>`;
    });
  }
  return frame(h, o, out);
}

/** Both axes numeric; points whose label is not a number are left out. */
function scatter(series: Series, o: ChartOptions): string {
  const p = o.palette;
  const h = o.axes?.x ? 360 : 340;
  const top = 56;
  const bottom = 296;
  const left = o.axes?.y ? 80 : 64;
  const right = W - 24;
  const pts = series.points.flatMap((pt) => {
    const xv = toNumber(pt.label);
    return xv === null ? [] : [{ x: xv, y: pt.value }];
  });
  if (!pts.length) return empty(o);
  const xs = pts.map((pt) => pt.x);
  const ys = pts.map((pt) => pt.y);
  // The x axis spans the data, not zero: a scatter of years would otherwise be squashed to the right edge.
  const xMin = Math.min(...xs);
  const xMax = Math.max(...xs);
  const xt = xMin === xMax ? [xMin - 1, xMin, xMin + 1] : niceTicks(0, xMax - xMin, 5).map((t) => Number((t + xMin).toPrecision(12)));
  const yt = niceTicks(Math.min(...ys), Math.max(...ys), 5);
  const [xl, xh, yl, yh] = [xt[0]!, xt[xt.length - 1]!, yt[0]!, yt[yt.length - 1]!];
  const x = (v: number) => left + ((v - xl) / (xh - xl)) * (right - left);
  const y = (v: number) => bottom - ((v - yl) / (yh - yl)) * (bottom - top);
  let out = '';
  for (const t of yt) {
    out += `<line x1="${left}" y1="${y(t)}" x2="${right}" y2="${y(t)}" stroke="${p.grid}" stroke-width="1"/>`;
    out += `<text x="${left - 8}" y="${y(t) + 4}" font-size="11" text-anchor="end" fill="${p.muted}">${fmt(t)}</text>`;
  }
  for (const t of xt) {
    out += `<line x1="${x(t)}" y1="${top}" x2="${x(t)}" y2="${bottom}" stroke="${p.grid}" stroke-width="1"/>`;
    out += `<text x="${x(t)}" y="${bottom + 20}" font-size="11" text-anchor="middle" fill="${p.muted}">${fmt(t)}</text>`;
  }
  out += xTitle(o, (left + right) / 2, bottom + 42) + yTitle(o, (top + bottom) / 2);
  // Hover titles only on a few dots: a thousand <title> elements make the page heavy and nobody reads them.
  const titled = pts.length <= 200;
  for (const pt of pts) {
    out += `<circle cx="${x(pt.x).toFixed(1)}" cy="${y(pt.y).toFixed(1)}" r="3.5" fill="${p.mark}" fill-opacity="0.7">${titled ? `<title>${fmt(pt.x)}, ${fmt(pt.y)}</title>` : ''}</circle>`;
  }
  return frame(h, o, out);
}

function empty(o: ChartOptions): string {
  return frame(120, o, `<text x="16" y="72" font-size="13" fill="${o.palette.muted}">No numbers to chart in these columns.</text>`);
}

export function chartSvg(series: Series, o: ChartOptions): string {
  if (!series.points.length) return empty(o);
  return o.kind === 'bar' ? bars(series, o) : o.kind === 'scatter' ? scatter(series, o) : line(series, o);
}
