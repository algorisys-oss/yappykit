import { describe, expect, it } from 'vitest';
import { buildBulk, fileStem, MAX_BULK, planBulk, readColumns } from './bulk';

describe('readColumns', () => {
  it('reads one code per line, keeping commas as part of the text', () => {
    const t = readColumns('https://a.example/1\nHello, world\n\n  https://a.example/2  \n', 'lines');
    expect(t.columns).toEqual(['Text']);
    expect(t.rows.map((r) => r.cells[0])).toEqual(['https://a.example/1', 'Hello, world', 'https://a.example/2']);
    // Line numbers are where the visitor will look for a problem.
    expect(t.rows.map((r) => r.line)).toEqual([1, 2, 4]);
  });

  it('reads a CSV with a header row as column names', () => {
    const t = readColumns('name,url\nMenu,https://x.example/menu\n"Bar, upstairs",https://x.example/bar\n', 'csv');
    expect(t.columns).toEqual(['name', 'url']);
    expect(t.rows).toHaveLength(2);
    expect(t.rows[1]!.cells).toEqual(['Bar, upstairs', 'https://x.example/bar']);
    expect(t.rows[1]!.line).toBe(3);
  });

  it('refuses a CSV with an unclosed quote rather than reading the rest as one cell', () => {
    expect(() => readColumns('a,b\n"oops,1\n2,3', 'csv')).toThrow(/quote/);
  });
});

describe('fileStem', () => {
  it('keeps a readable name and drops what a file system refuses', () => {
    expect(fileStem('Table 4 / Patio: "east"')).toBe('Table 4 - Patio- -east-');
    expect(fileStem('  ..hidden  ')).toBe('hidden');
    expect(fileStem('')).toBe('');
  });

  it('keeps names short enough for every file system', () => {
    expect(fileStem('x'.repeat(300)).length).toBeLessThanOrEqual(80);
  });
});

describe('planBulk', () => {
  const t = readColumns('name,url\nMenu,https://x.example/menu\n,https://x.example/two\nMenu,https://x.example/three\nEmpty,\n', 'csv');

  it('takes the text from one column and names from another, made unique', () => {
    const p = planBulk(t, { content: 1, name: 0 });
    expect(p.jobs.map((j) => j.text)).toEqual(['https://x.example/menu', 'https://x.example/two', 'https://x.example/three']);
    expect(p.jobs.map((j) => j.name)).toEqual(['Menu', 'qr-003', 'Menu-2']);
  });

  it('numbers the files by row when there is no name column', () => {
    const p = planBulk(t, { content: 1, name: null });
    expect(p.jobs.map((j) => j.name)).toEqual(['qr-002', 'qr-003', 'qr-004']);
  });

  it('lists rows with nothing to encode instead of dropping them silently', () => {
    const p = planBulk(t, { content: 1, name: 0 });
    expect(p.skipped).toEqual([{ line: 5, reason: 'empty' }]);
  });

  it('refuses more rows than the cap, saying how many', () => {
    const many = readColumns(Array.from({ length: MAX_BULK + 1 }, (_, i) => `row ${i}`).join('\n'), 'lines');
    expect(() => planBulk(many, { content: 0, name: null })).toThrow(String(MAX_BULK.toLocaleString('en')));
  });
});

describe('buildBulk', () => {
  it('makes an SVG per row in a ZIP, and reports a row too long to encode instead of failing the batch', async () => {
    const out = await buildBulk({
      jobs: [
        { line: 1, name: 'one', text: 'https://x.example/1' },
        { line: 2, name: 'huge', text: 'x'.repeat(4000) },
        { line: 3, name: 'three', text: 'three' },
      ],
      purpose: 'everyday',
      format: 'svg',
    });
    expect(out.made).toBe(2);
    expect(out.failed).toHaveLength(1);
    expect(out.failed[0]!.line).toBe(2);
    const names = new TextDecoder().decode(out.zip);
    expect(names).toContain('one.svg');
    expect(names).toContain('three.svg');
    expect(names).not.toContain('huge.svg');
    // A ZIP: local file header signature first.
    expect([...out.zip.slice(0, 4)]).toEqual([0x50, 0x4b, 0x03, 0x04]);
  });
});
