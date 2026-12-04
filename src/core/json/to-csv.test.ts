import { describe, it, expect } from 'vitest';
import { flattenRecord, jsonToCsv, MAX_JSON_CHARS } from './to-csv';

describe('flattening one record', () => {
  it('turns nested objects into dot-path keys', () => {
    expect(flattenRecord({ id: 1, address: { city: 'Lima', geo: { lat: -12 } } })).toEqual({
      values: { id: 1, 'address.city': 'Lima', 'address.geo.lat': -12 },
      clashes: [],
    });
  });
  it('keeps arrays and empty objects whole, as JSON text', () => {
    expect(flattenRecord({ tags: ['a', 'b'], meta: {} }).values).toEqual({ tags: '["a","b"]', meta: '{}' });
  });
  it('reports a key that a nested path already produced', () => {
    const r = flattenRecord({ a: { b: 1 }, 'a.b': 2 });
    expect(r.values).toEqual({ 'a.b': 1 });
    expect(r.clashes).toEqual(['a.b']);
  });
});

describe('JSON to CSV', () => {
  it('writes the union of keys, in the order they first appear', () => {
    const r = jsonToCsv('[{"id":1,"name":"Ann"},{"id":2,"email":"bo@example.com"}]');
    expect(r.columns).toEqual(['id', 'name', 'email']);
    expect(r.csv).toBe('id,name,email\r\n1,Ann,\r\n2,,bo@example.com');
    expect(r.rows).toBe(2);
  });
  it('flattens nested objects into columns', () => {
    const r = jsonToCsv('[{"id":1,"address":{"city":"Lima","zip":"15001"}}]');
    expect(r.csv).toBe('id,address.city,address.zip\r\n1,Lima,15001');
  });
  it('quotes commas, quotes and new lines per RFC 4180', () => {
    const r = jsonToCsv('[{"note":"a, \\"b\\"\\nc"}]');
    expect(r.csv).toBe('note\r\n"a, ""b""\nc"');
  });
  it('writes null as an empty cell and booleans as true or false', () => {
    expect(jsonToCsv('[{"a":null,"b":true,"c":false}]').csv).toBe('a,b,c\r\n,true,false');
  });
  it('takes a single object as one row', () => {
    expect(jsonToCsv('{"a":1}').csv).toBe('a\r\n1');
  });
  it('takes a list of plain values as one column', () => {
    expect(jsonToCsv('[1,"two",null]').csv).toBe('value\r\n1\r\ntwo\r\n');
  });
  it('uses the chosen delimiter and adds a byte order mark when asked', () => {
    expect(jsonToCsv('[{"a":1,"b":2}]', { delimiter: ';', bom: true }).csv).toBe('﻿a;b\r\n1;2');
    expect(jsonToCsv('[{"a":1,"b":2}]', { delimiter: '\t' }).csv).toBe('a\tb\r\n1\t2');
  });
  it('warns about cells a spreadsheet would run as a formula', () => {
    const r = jsonToCsv('[{"x":"=1+1"},{"x":"-5"},{"x":"@sum"}]');
    expect(r.warnings).toContain('2 cells start with =, +, - or @, which Excel and Google Sheets may run as a formula.');
  });
  it('does not count a negative number as a formula', () => {
    expect(jsonToCsv('[{"x":-5}]').warnings).toEqual([]);
  });
  it('warns about whole numbers too big to keep every digit', () => {
    const r = jsonToCsv('[{"id":12345678901234567890},{"id":9007199254740991},{"id":1e300}]');
    expect(r.warnings).toEqual([
      '2 numbers are larger than 9007199254740991, so they may have lost digits on the way in. If they are IDs, put them in quotes in the JSON.',
    ]);
  });
  it('warns when two keys flatten to the same column', () => {
    expect(jsonToCsv('[{"a":{"b":1},"a.b":2}]').warnings).toEqual([
      'Two fields both become the column a.b; the first one is kept.',
    ]);
  });
  it('explains invalid JSON, an empty list and a bare value', () => {
    expect(() => jsonToCsv('{"a":')).toThrow(/This is not valid JSON/);
    expect(() => jsonToCsv('[]')).toThrow('The JSON array is empty, so there are no rows to write.');
    expect(() => jsonToCsv('42')).toThrow('CSV needs an array of objects, like [{"id": 1, "name": "Ann"}].');
  });
  it('refuses input past the cap with the size', () => {
    expect(() => jsonToCsv(' '.repeat(MAX_JSON_CHARS + 1))).toThrow(/This tool takes up to 5 MB/);
  });
});
