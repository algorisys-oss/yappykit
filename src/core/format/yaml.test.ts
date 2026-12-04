import { describe, it, expect } from 'vitest';
import { formatYaml } from './yaml';
import { FormatError } from './format-error';

const messy = 'a:   1\nb:\n    - x\n    - "y"\n# note\nc: {d: 1, e: [1,2]}\n---\nz: true\n';

describe('formatYaml', () => {
  it('re-indents, keeps comments, quotes and every document', () => {
    expect(formatYaml(messy)).toEqual({
      text: 'a: 1\nb:\n  - x\n  - "y"\n# note\nc: { d: 1, e: [ 1, 2 ] }\n---\nz: true\n',
      documents: 2,
    });
  });

  it('can turn {…} and […] into indented blocks, at the indent asked for', () => {
    expect(formatYaml('c: {d: 1, e: [1,2]}', { flow: 'block', indent: 4 }).text).toBe(
      'c:\n    d: 1\n    e:\n        - 1\n        - 2\n',
    );
  });

  it('does not fold long strings onto several lines', () => {
    const long = `k: ${'word '.repeat(40).trim()}\n`;
    expect(formatYaml(long).text).toBe(long);
  });

  it('says where the YAML is broken', () => {
    expect(() => formatYaml('a: [1, 2\nb: 3\n')).toThrow(FormatError);
    expect(() => formatYaml('a: [1, 2\nb: 3\n')).toThrow(/^Line 2, column 1: Flow sequence/);
  });

  it('refuses duplicate keys, which most parsers silently overwrite', () => {
    expect(() => formatYaml('a: 1\na: 2\n')).toThrow(/Line 2, column 1: Map keys must be unique/);
  });

  it('returns nothing for empty input', () => {
    expect(formatYaml('  \n')).toEqual({ text: '', documents: 0 });
  });
});
