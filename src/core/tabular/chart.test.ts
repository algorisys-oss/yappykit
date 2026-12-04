import { describe, expect, it } from 'vitest';
import { buildSeries, chartSvg, niceTicks, type Palette } from './chart';

const g = {
  headers: ['region', 'sales', 'month'],
  rows: [
    ['North', '100', '2024-01'],
    ['South', '50', '2024-02'],
    ['North', '30', '2024-03'],
    ['East', 'n/a', '2024-04'],
    ['', '20', '2024-05'],
  ],
};

const palette: Palette = { fg: 'var(--fg)', muted: 'var(--muted)', grid: 'var(--border)', mark: 'var(--accent)', bg: 'var(--bg)' };

describe('buildSeries', () => {
  it('counts rows per category, biggest first', () => {
    const s = buildSeries(g, { measure: 'count', label: 0, value: null });
    expect(s.points).toEqual([
      { label: 'North', value: 2 },
      { label: 'South', value: 1 },
      { label: 'East', value: 1 },
      { label: '(blank)', value: 1 },
    ]);
  });

  it('sums a value per category and reports what it skipped', () => {
    const s = buildSeries(g, { measure: 'sum', label: 0, value: 1 });
    expect(s.points[0]).toEqual({ label: 'North', value: 130 });
    expect(s.skipped).toBe(1);
  });

  it('averages a value per category', () => {
    const s = buildSeries(g, { measure: 'mean', label: 0, value: 1 });
    expect(s.points[0]).toEqual({ label: 'North', value: 65 });
  });

  it('keeps file order for values over a column', () => {
    const s = buildSeries(g, { measure: 'values', label: 2, value: 1 });
    expect(s.points.map((p) => p.label)).toEqual(['2024-01', '2024-02', '2024-03', '2024-05']);
    expect(s.skipped).toBe(1);
  });

  it('pairs two number columns and skips a row when either is not a number', () => {
    const t = {
      headers: ['x', 'y'],
      rows: [['1', '10'], ['2', 'n/a'], ['abc', '5'], ['', ''], ['3.5', '7']],
    };
    const s = buildSeries(t, { measure: 'pairs', label: 0, value: 1 });
    expect(s.points).toEqual([
      { label: '1', value: 10 },
      { label: '3.5', value: 7 },
    ]);
    expect(s.skipped).toBe(2);
  });

  it('folds categories past the limit into Other', () => {
    const rows = Array.from({ length: 30 }, (_, i) => [`c${i}`]);
    const s = buildSeries({ headers: ['c'], rows }, { measure: 'count', label: 0, value: null }, 10);
    expect(s.points).toHaveLength(10);
    expect(s.points[9]).toEqual({ label: 'Other (21)', value: 21 });
  });
});

describe('niceTicks', () => {
  it('steps by 1, 2 or 5 times a power of ten from zero', () => {
    expect(niceTicks(0, 130)).toEqual([0, 20, 40, 60, 80, 100, 120, 140]);
    expect(niceTicks(0, 1)).toEqual([0, 0.2, 0.4, 0.6, 0.8, 1]);
  });

  it('covers negative values', () => {
    const t = niceTicks(-30, 70);
    expect(t[0]).toBeLessThanOrEqual(-30);
    expect(t[t.length - 1]).toBeGreaterThanOrEqual(70);
  });

  it('copes with a flat series', () => {
    expect(niceTicks(0, 0)).toEqual([0, 1]);
  });
});

describe('chartSvg', () => {
  const series = { points: [{ label: 'North', value: 130 }, { label: 'A & <B>', value: 50 }], skipped: 0 };

  it('draws one bar per point with the palette colours', () => {
    const svg = chartSvg(series, { kind: 'bar', title: 'Sales by region', palette });
    expect(svg.startsWith('<svg')).toBe(true);
    expect(svg.match(/<path class="mark"/g)).toHaveLength(2);
    expect(svg).toContain('fill="var(--accent)"');
    expect(svg).toContain('Sales by region');
  });

  it('escapes labels', () => {
    const svg = chartSvg(series, { kind: 'bar', title: 't', palette });
    expect(svg).toContain('A &amp; &lt;B&gt;');
    expect(svg).not.toContain('<B>');
  });

  it('draws a line through every point', () => {
    const svg = chartSvg(series, { kind: 'line', title: 't', palette });
    expect(svg.match(/<polyline/g)).toHaveLength(1);
    expect(svg.match(/<circle/g)).toHaveLength(2);
  });

  it('draws a scatter as one dot per pair, placed by its x value', () => {
    const pairs = { points: [{ label: '1', value: 10 }, { label: '100', value: 20 }, { label: '50', value: 5 }], skipped: 0 };
    const svg = chartSvg(pairs, { kind: 'scatter', title: 't', palette });
    expect(svg).not.toContain('<polyline');
    const cx = [...svg.matchAll(/<circle cx="([\d.]+)"/g)].map((m) => Number(m[1]));
    expect(cx).toHaveLength(3);
    // 50 sits between 1 and 100, though it comes last in the file.
    expect(cx[2]).toBeGreaterThan(cx[0]!);
    expect(cx[2]).toBeLessThan(cx[1]!);
  });

  it('names both axes when asked', () => {
    for (const kind of ['bar', 'line', 'scatter'] as const) {
      const pts = { points: [{ label: '1', value: 2 }], skipped: 0 };
      const svg = chartSvg(pts, { kind, title: 't', palette, axes: { x: 'Unit <Price>', y: 'Qty' } });
      expect(svg).toContain('Unit &lt;Price&gt;');
      expect(svg).toContain('>Qty</text>');
    }
  });

  it('says so when there is nothing to draw', () => {
    expect(chartSvg({ points: [], skipped: 0 }, { kind: 'bar', title: 't', palette })).toContain('No numbers to chart');
  });
});
