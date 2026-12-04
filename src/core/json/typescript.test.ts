import { describe, it, expect } from 'vitest';
import { parseJson } from './parse';
import { jsonToTypeScript } from './typescript';

const ts = (text: string, opts?: Parameters<typeof jsonToTypeScript>[1]) => jsonToTypeScript(parseJson(text), opts);

describe('jsonToTypeScript', () => {
  it('writes an interface per object, nested ones named after their key', () => {
    expect(ts('{"id": 1, "name": "Ada", "active": true, "address": {"city": "Pune", "zip": "411001"}}')).toBe(
      [
        'export interface Root {',
        '  id: number;',
        '  name: string;',
        '  active: boolean;',
        '  address: Address;',
        '}',
        '',
        'export interface Address {',
        '  city: string;',
        '  zip: string;',
        '}',
        '',
      ].join('\n'),
    );
  });

  it('merges array items: a key missing from some items is optional, mixed values a union', () => {
    expect(ts('{"users": [{"id": 1, "nick": "a"}, {"id": 2, "nick": null, "admin": true}]}')).toBe(
      [
        'export interface Root {',
        '  users: User[];',
        '}',
        '',
        'export interface User {',
        '  id: number;',
        '  nick: string | null;',
        '  admin?: boolean;',
        '}',
        '',
      ].join('\n'),
    );
  });

  it('handles arrays of primitives, mixed arrays and empty arrays', () => {
    expect(ts('{"tags": ["a"], "mixed": [1, "b"], "none": []}')).toBe(
      ['export interface Root {', '  tags: string[];', '  mixed: (string | number)[];', '  none: unknown[];', '}', ''].join('\n'),
    );
  });

  it('quotes keys that are not identifiers', () => {
    expect(ts('{"first name": "Ada", "x-id": 1, "$ok": true}')).toBe(
      ['export interface Root {', '  "first name": string;', '  "x-id": number;', '  $ok: boolean;', '}', ''].join('\n'),
    );
  });

  it('reuses one interface for objects of the same shape', () => {
    expect(ts('{"home": {"city": "a"}, "work": {"city": "b"}}')).toBe(
      ['export interface Root {', '  home: Home;', '  work: Home;', '}', '', 'export interface Home {', '  city: string;', '}', ''].join('\n'),
    );
  });

  it('gives two different shapes with the same key name different names', () => {
    const out = ts('{"a": {"item": {"x": 1}}, "b": {"item": {"y": 1}}}');
    expect(out).toContain('export interface Item {\n  x: number;\n}');
    expect(out).toContain('export interface Item2 {\n  y: number;\n}');
  });

  it('uses the root name it is given, and a type alias for a top-level array or value', () => {
    expect(ts('[{"id": 1}]', { rootName: 'Order' })).toBe(
      ['export type Order = OrderItem[];', '', 'export interface OrderItem {', '  id: number;', '}', ''].join('\n'),
    );
    expect(ts('"x"')).toBe('export type Root = string;\n');
  });
});
