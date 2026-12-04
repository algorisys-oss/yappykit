/**
 * Nested JSON to one level of path keys ({"a.b": 1}) and back. Works on the
 * parsed tree, so big numbers and key order come through unchanged.
 */
import { JsonError, JsonObject, type JsonValue } from './parse';

export interface FlattenOptions {
  separator?: string;
  /** dot: tags.0; brackets: tags[0]. */
  arrays?: 'dot' | 'brackets';
}

const isEmpty = (v: JsonValue) => (Array.isArray(v) && v.length === 0) || (v instanceof JsonObject && v.entries.length === 0);

export function flattenJson(root: JsonValue, opts: FlattenOptions = {}): { value: JsonObject; clashes: string[] } {
  if (!Array.isArray(root) && !(root instanceof JsonObject)) {
    throw new JsonError('There is nothing to flatten: paste an object or an array.');
  }
  const sep = opts.separator ?? '.';
  const brackets = opts.arrays === 'brackets';
  const out: [string, JsonValue][] = [];
  const walk = (v: JsonValue, prefix: string): void => {
    // An empty object or array has no leaves, so it is kept as a value or it would vanish.
    if (prefix && (isEmpty(v) || !(Array.isArray(v) || v instanceof JsonObject))) {
      out.push([prefix, v]);
      return;
    }
    if (Array.isArray(v)) {
      v.forEach((item, i) => walk(item, brackets ? `${prefix}[${i}]` : prefix ? `${prefix}${sep}${i}` : String(i)));
    } else if (v instanceof JsonObject) {
      for (const [k, item] of v.entries) walk(item, prefix ? `${prefix}${sep}${k}` : k);
    }
  };
  walk(root, '');
  const seen = new Set<string>();
  const clashes = new Set<string>();
  for (const [k] of out) {
    if (seen.has(k)) clashes.add(k);
    seen.add(k);
  }
  return { value: new JsonObject(out), clashes: [...clashes] };
}

/** A container being rebuilt. Map keeps insertion order, integer-like keys included. */
class Node {
  readonly children = new Map<string, Node | JsonValue>();
}

const INDEX = /^(?:0|[1-9]\d*)$/;

function splitPath(key: string, sep: string): string[] {
  const parts: string[] = [];
  for (const piece of sep ? key.split(sep) : [key]) {
    // tags[0][1] splits into tags, 0, 1; a key with no brackets stays whole.
    const m = /^(.*?)((?:\[\d+\])+)$/.exec(piece);
    if (m) {
      if (m[1]) parts.push(m[1]);
      for (const idx of m[2]!.matchAll(/\[(\d+)\]/g)) parts.push(idx[1]!);
    } else parts.push(piece);
  }
  return parts;
}

function build(node: Node, arrays: boolean): JsonValue {
  const entries: [string, JsonValue][] = [...node.children].map(([k, v]) => [k, v instanceof Node ? build(v, arrays) : v]);
  if (arrays && entries.length > 0 && entries.every(([k], i) => INDEX.test(k) && Number(k) === i)) return entries.map(([, v]) => v);
  return new JsonObject(entries);
}

const short = (v: JsonValue) => {
  if (Array.isArray(v)) return 'an array';
  if (v instanceof JsonObject) return 'an object';
  if (v === null || typeof v === 'boolean') return String(v);
  const s = typeof v === 'string' ? JSON.stringify(v) : v.raw;
  return s.length > 30 ? s.slice(0, 29) + '…' : s;
};

/** arrays: keys 0, 1, 2 … under one parent become an array (default on). */
export function unflattenJson(root: JsonValue, opts: { separator?: string; arrays?: boolean } = {}): JsonValue {
  if (!(root instanceof JsonObject)) {
    throw new JsonError('Paste one object whose keys are paths, such as {"user.name": "Ada"}.');
  }
  const sep = opts.separator ?? '.';
  const top = new Node();
  for (const [key, value] of root.entries) {
    const parts = splitPath(key, sep);
    let node = top;
    for (let i = 0; i < parts.length - 1; i++) {
      const part = parts[i]!;
      const existing = node.children.get(part);
      if (existing instanceof Node) node = existing;
      else if (existing === undefined || isEmpty(existing)) {
        const next = new Node();
        node.children.set(part, next);
        node = next;
      } else {
        const parent = parts.slice(0, i + 1).join(sep);
        throw new JsonError(`"${key}" needs "${parent}" to hold an object, but "${parent}" is already ${short(existing)}.`);
      }
    }
    const last = parts[parts.length - 1]!;
    const existing = node.children.get(last);
    if (existing instanceof Node && !isEmpty(value)) {
      throw new JsonError(`"${key}" is set to ${short(value)}, but other keys put values inside it.`);
    }
    if (!(existing instanceof Node)) node.children.set(last, value);
  }
  return build(top, opts.arrays ?? true);
}
