/**
 * A structural comparison of two JSON documents: which paths were added,
 * removed or changed. Key order and whitespace do not count; array items are
 * compared by position.
 */
import { canonicalNumber, JsonNumber, JsonObject, type JsonValue } from './parse';
import { formatPath, type PathPart } from './path';
import { printJson } from './print';

export interface JsonChange {
  kind: 'added' | 'removed' | 'changed';
  path: PathPart[];
  before?: JsonValue;
  after?: JsonValue;
}

type Kind = 'null' | 'boolean' | 'number' | 'string' | 'array' | 'object';
const kindOf = (v: JsonValue): Kind =>
  v === null ? 'null' : Array.isArray(v) ? 'array' : v instanceof JsonObject ? 'object' : v instanceof JsonNumber ? 'number' : (typeof v as 'string' | 'boolean');

/** Later duplicates win, as with JSON.parse. */
const keyed = (o: JsonObject) => new Map(o.entries);

export function diffJson(a: JsonValue, b: JsonValue): JsonChange[] {
  const out: JsonChange[] = [];
  const path: PathPart[] = [];
  const walk = (x: JsonValue, y: JsonValue): void => {
    const kx = kindOf(x);
    if (kx !== kindOf(y)) return void out.push({ kind: 'changed', path: [...path], before: x, after: y });
    if (kx === 'number') {
      if (canonicalNumber((x as JsonNumber).raw) !== canonicalNumber((y as JsonNumber).raw)) out.push({ kind: 'changed', path: [...path], before: x, after: y });
    } else if (kx === 'array') {
      const xs = x as JsonValue[];
      const ys = y as JsonValue[];
      for (let i = 0; i < Math.max(xs.length, ys.length); i++) {
        path.push(i);
        if (i >= ys.length) out.push({ kind: 'removed', path: [...path], before: xs[i] });
        else if (i >= xs.length) out.push({ kind: 'added', path: [...path], after: ys[i] });
        else walk(xs[i]!, ys[i]!);
        path.pop();
      }
    } else if (kx === 'object') {
      const mx = keyed(x as JsonObject);
      const my = keyed(y as JsonObject);
      for (const [k, vx] of mx) {
        path.push(k);
        if (my.has(k)) walk(vx, my.get(k)!);
        else out.push({ kind: 'removed', path: [...path], before: vx });
        path.pop();
      }
      for (const [k, vy] of my) {
        if (!mx.has(k)) out.push({ kind: 'added', path: [...path, k], after: vy });
      }
    } else if (x !== y) out.push({ kind: 'changed', path: [...path], before: x, after: y });
  };
  walk(a, b);
  return out;
}

const SIGN = { added: '+', removed: '-', changed: '~' } as const;

/** One line per change: "~ $.a: 1 → 2", "+ $.b: …", "- $.c: …", values on one line. */
export function diffReport(changes: readonly JsonChange[]): string {
  return changes
    .map((c) => {
      const p = `${SIGN[c.kind]} ${formatPath(c.path)}: `;
      if (c.kind === 'changed') return p + `${printJson(c.before!, '')} → ${printJson(c.after!, '')}`;
      return p + printJson(c.kind === 'added' ? c.after! : c.before!, '');
    })
    .join('\n');
}
