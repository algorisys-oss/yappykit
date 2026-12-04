import { describe, expect, it } from 'vitest';
import { runCsvJob } from './jobs';

describe('runCsvJob', () => {
  it('converts to JSON and names the download after the input', () => {
    const r = runCsvJob({ op: 'json', name: 'people.csv', text: 'a\n1', options: { delimiter: 'auto', types: 'detect' } });
    expect(r).toMatchObject({ ok: true, outputs: [{ label: 'JSON', text: '[\n  {\n    "a": 1\n  }\n]', filename: 'people.json' }] });
  });

  it('names converted files by their new delimiter', () => {
    const tsv = runCsvJob({ op: 'convert', name: 'people.csv', text: 'a,b', options: { from: 'auto', to: '\t' } });
    expect(tsv.ok && tsv.outputs[0]).toMatchObject({ label: 'Tab-separated', text: 'a\tb', filename: 'people.tsv' });
    const semi = runCsvJob({ op: 'convert', name: 'people.csv', text: 'a,b', options: { from: 'auto', to: ';' } });
    expect(semi.ok && semi.outputs[0]!.filename).toBe('people-semicolon.csv');
    const comma = runCsvJob({ op: 'convert', name: '', text: 'a\tb', options: { from: 'auto', to: ',' } });
    expect(comma.ok && comma.outputs[0]!.filename).toBe('data.csv');
    const pipe = runCsvJob({ op: 'convert', name: 'x.tsv', text: 'a\tb', options: { from: 'auto', to: '|' } });
    expect(pipe.ok && pipe.outputs[0]!.filename).toBe('x.txt');
  });

  it('formats, with an aligned preview that is not offered as a file', () => {
    const r = runCsvJob({ op: 'format', name: 'f.csv', text: 'a , b\n1', options: { delimiter: 'auto', quote: 'needed', trim: true, pad: true } });
    expect(r.ok && r.outputs.map((o) => [o.label, o.text, o.filename])).toEqual([
      ['Formatted CSV', 'a,b\n1,', 'f-formatted.csv'],
      ['Aligned preview', 'a  b\n1', undefined],
    ]);
  });

  it('validates, with the summary as a note and the report as a file', () => {
    const r = runCsvJob({ op: 'validate', name: 'v.csv', text: 'a,b\n1', options: { delimiter: 'auto' } });
    expect(r.ok && r.notes).toEqual(['1 problem found in 2 rows, comma-separated.']);
    expect(r.ok && r.outputs[0]).toMatchObject({ label: 'Report', filename: 'v-report.txt' });
  });

  it('merges and splits', () => {
    const m = runCsvJob({ op: 'merge', name: '', text: 'a,b\n1,2', options: { delimiter: 'auto', columns: [0, 1], separator: ' ', name: 'ab', keep: false, skipEmpty: true } });
    expect(m.ok && m.outputs[0]).toMatchObject({ text: 'ab\n1 2', filename: 'data-merged.csv' });
    const s = runCsvJob({ op: 'split', name: '', text: 'ab\n1 2', options: { delimiter: 'auto', column: 0, separator: ' ', parts: 0, names: ['a', 'b'], keep: false, trim: true } });
    expect(s.ok && s.outputs[0]).toMatchObject({ text: 'a,b\n1,2', filename: 'data-split.csv' });
  });

  it('turns a refusal into an error result rather than throwing', () => {
    expect(runCsvJob({ op: 'json', name: '', text: '"open', options: { delimiter: 'auto', types: 'text' } })).toEqual({
      ok: false,
      error: expect.stringMatching(/never closed/),
    });
  });
});
