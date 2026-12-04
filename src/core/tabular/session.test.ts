import { describe, expect, it } from 'vitest';
import { createSession, MAX_FILE_BYTES, PREVIEW_ROWS } from './session';

const bytes = (s: string) => new TextEncoder().encode(s).buffer as ArrayBuffer;
const csv = 'item,qty\nPen,10\nCup,\nPen,10\nBook,3\n';

async function loaded() {
  const s = createSession();
  const r = await s.handle({ type: 'load', name: 'orders.csv', bytes: bytes(csv) });
  return { s, r };
}

describe('session', () => {
  it('loads a CSV and returns a preview', async () => {
    const { r } = await loaded();
    expect(r).toMatchObject({ ok: true, view: { headers: ['item', 'qty'], rowCount: 4 } });
  });

  it('refuses a file with no columns', async () => {
    const r = await createSession().handle({ type: 'load', name: 'x.csv', bytes: bytes('') });
    expect(r.ok).toBe(false);
  });

  it('refuses a file over the size limit before reading it', async () => {
    const r = await createSession().handle({ type: 'load', name: 'x.csv', bytes: new ArrayBuffer(MAX_FILE_BYTES + 1) });
    expect(r).toMatchObject({ ok: false });
  });

  it('answers a job before any file with an error, not a crash', async () => {
    const r = await createSession().handle({ type: 'job', job: { op: 'profile' } });
    expect(r.ok).toBe(false);
  });

  it('runs analyses on the current table', async () => {
    const { s } = await loaded();
    const r = await s.handle({ type: 'job', job: { op: 'profile' } });
    expect(r.ok && r.type === 'job' && r.value.op === 'profile' && r.value.profile.columns[1]!.sum).toBe(23);
  });

  it('keeps a transform as a pending result until it is committed', async () => {
    const { s } = await loaded();
    const r = await s.handle({ type: 'job', job: { op: 'dedupe', opts: { columns: [], ignoreCase: false, trim: false } } });
    expect(r.ok && r.type === 'job' && r.view?.rowCount).toBe(3);
    const before = await s.handle({ type: 'csv', which: 'current' });
    expect(before.ok && before.type === 'csv' && before.csv.split('\r\n')).toHaveLength(5);
    const result = await s.handle({ type: 'csv', which: 'result' });
    expect(result.ok && result.type === 'csv' && result.csv).toBe('item,qty\r\nPen,10\r\nCup,\r\nBook,3');
    const c = await s.handle({ type: 'commit' });
    expect(c.ok && c.type === 'view' && c.view.rowCount).toBe(3);
    const reset = await s.handle({ type: 'reset' });
    expect(reset.ok && reset.type === 'view' && reset.view.rowCount).toBe(4);
  });

  it('sorts, filters, tidies, fills and charts', async () => {
    const { s } = await loaded();
    const sorted = await s.handle({
      type: 'job',
      job: { op: 'sort-filter', sort: [{ column: 1, desc: true }], filters: [{ column: 1, op: 'not-empty', value: '' }], match: 'all' },
    });
    expect(sorted.ok && sorted.type === 'job' && sorted.view?.rows.map((r) => r[0])).toEqual(['Pen', 'Pen', 'Book']);
    const tidy = await s.handle({
      type: 'job',
      job: { op: 'tidy', opts: { trim: true, collapseSpaces: true, dropEmptyRows: true, dropEmptyColumns: true, headers: 'title' } },
    });
    expect(tidy.ok && tidy.type === 'job' && tidy.view?.headers).toEqual(['Item', 'Qty']);
    const fill = await s.handle({ type: 'job', job: { op: 'fix-missing', action: { kind: 'fill', columns: [1], with: 'value', value: '0' } } });
    expect(fill.ok && fill.type === 'job' && fill.value.op === 'fix-missing' && fill.value.changed).toBe(1);
    const chart = await s.handle({ type: 'job', job: { op: 'chart', spec: { measure: 'sum', label: 0, value: 1 } } });
    expect(chart.ok && chart.type === 'job' && chart.value.op === 'chart' && chart.value.series.points[0]).toEqual({ label: 'Pen', value: 20 });
  });

  it('previews at most PREVIEW_ROWS rows but counts them all', async () => {
    const big = 'n\n' + Array.from({ length: PREVIEW_ROWS + 5 }, (_, i) => i).join('\n');
    const r = await createSession().handle({ type: 'load', name: 'n.csv', bytes: bytes(big) });
    expect(r.ok && r.type === 'view' && r.view.rows.length).toBe(PREVIEW_ROWS);
    expect(r.ok && r.type === 'view' && r.view.rowCount).toBe(PREVIEW_ROWS + 5);
  });
});
