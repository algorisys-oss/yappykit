import { describe, it, expect } from 'vitest';
import { validateJson } from './validate';

describe('validateJson', () => {
  it('summarises valid JSON: root type, size, depth and value count', () => {
    const r = validateJson('{"a": [1, 2, {"b": null}], "c": "x"}');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.summary).toMatchObject({ root: 'object', size: 2, depth: 3, values: 7 });
    expect(r.summary.duplicates).toEqual([]);
    expect(r.summary.inexact).toEqual([]);
  });

  it('warns about duplicate keys, which most parsers resolve by keeping the last', () => {
    const r = validateJson('{"user": {"id": 1, "id": 2}}');
    expect(r.ok && r.summary.duplicates).toEqual(['$.user.id']);
  });

  it('warns about numbers JavaScript would round', () => {
    const r = validateJson('[{"id": 12345678901234567890}, 1.5]');
    expect(r.ok && r.summary.inexact).toEqual([{ path: '$[0].id', raw: '12345678901234567890' }]);
  });

  it('reports an error with the line, a short excerpt and where the caret goes', () => {
    const r = validateJson('{\n  "name": \'Ada\'\n}');
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.error.line).toBe(2);
    expect(r.error.column).toBe(11);
    expect(r.error.reason).toMatch(/single quotes/i);
    expect(r.excerpt).toBe('  "name": \'Ada\'');
    expect(r.caret).toBe(10);
  });

  it('cuts a long minified line down to the part around the error', () => {
    const text = '[' + '1,'.repeat(200) + '1,]';
    const r = validateJson(text);
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.excerpt.length).toBeLessThanOrEqual(82);
    expect(r.excerpt[r.caret]).toBe(',');
    expect(r.excerpt.startsWith('…')).toBe(true);
  });
});
