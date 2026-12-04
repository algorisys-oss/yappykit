import { JsonObject, type JsonValue } from './parse';

export interface SortOptions {
  order?: 'asc' | 'desc';
  /** code: by character code, as jq -S and canonical JSON do; natural: ignoring case, with 2 before 10. */
  compare?: 'code' | 'natural';
}

const natural = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });

/** Object keys sorted at every level. Arrays keep their order: in JSON that order is data. */
export function sortKeys(v: JsonValue, opts: SortOptions = {}): JsonValue {
  const dir = opts.order === 'desc' ? -1 : 1;
  const cmp =
    opts.compare === 'natural'
      ? (a: string, b: string) => natural.compare(a, b) * dir
      : (a: string, b: string) => (a < b ? -dir : a > b ? dir : 0);
  const walk = (val: JsonValue): JsonValue => {
    if (Array.isArray(val)) return val.map(walk);
    if (val instanceof JsonObject) {
      // Array.prototype.sort is stable, so equal keys keep the order they were written in.
      return new JsonObject(val.entries.map(([k, item]): [string, JsonValue] => [k, walk(item)]).sort((x, y) => cmp(x[0], y[0])));
    }
    return val;
  };
  return walk(v);
}
