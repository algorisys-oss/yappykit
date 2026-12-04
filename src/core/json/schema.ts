/**
 * A JSON Schema (draft 2020-12) inferred from one sample document.
 *
 * Every item of an array is merged into one description, so a key present in
 * only some items is optional, and a value seen with two types gets both
 * ("type": ["string", "null"]). An integer seen beside a decimal becomes
 * "number". A string format (date, email, ...) is kept only when every
 * sample matches it. Big integers stay integers: the parser keeps their text.
 */
import { JsonNumber, JsonObject, type JsonValue } from './parse';

export const SCHEMA_DIALECT = 'https://json-schema.org/draft/2020-12/schema';

export interface SchemaOptions {
  /** Detect date-time, date, email, uri and uuid strings. Default true. */
  formats?: boolean;
}

type TypeName = 'null' | 'boolean' | 'integer' | 'number' | 'string' | 'array' | 'object';

export type Schema = { [key: string]: unknown };

interface Acc {
  types: TypeName[];
  /** undefined until a string is seen; null once samples disagree. */
  format: string | null | undefined;
  objects: number;
  props: Map<string, { acc: Acc; seen: number }>;
  items: Acc | null;
}

const newAcc = (): Acc => ({ types: [], format: undefined, objects: 0, props: new Map(), items: null });

const FORMATS: [string, (s: string) => boolean][] = [
  ['date-time', (s) => /^\d{4}-\d{2}-\d{2}[Tt]\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:[Zz]|[+-]\d{2}:\d{2})$/.test(s) && !Number.isNaN(Date.parse(s))],
  ['date', (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s))],
  ['email', (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)],
  ['uri', (s) => /^[a-z][a-z\d+.-]*:\/\/\S+$/i.test(s)],
  ['uuid', (s) => /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i.test(s)],
];

const formatOf = (s: string): string | null => FORMATS.find(([, ok]) => ok(s))?.[0] ?? null;

function add(acc: Acc, v: JsonValue, formats: boolean): void {
  const type: TypeName =
    v === null ? 'null'
    : typeof v === 'boolean' ? 'boolean'
    : typeof v === 'string' ? 'string'
    : v instanceof JsonNumber ? (/^-?\d+$/.test(v.raw) ? 'integer' : 'number')
    : Array.isArray(v) ? 'array'
    : 'object';
  if (!acc.types.includes(type)) acc.types.push(type);

  if (typeof v === 'string' && formats) {
    const f = formatOf(v);
    acc.format = acc.format === undefined ? f : acc.format === f ? f : null;
  } else if (Array.isArray(v)) {
    for (const item of v) add((acc.items ??= newAcc()), item, formats);
  } else if (v instanceof JsonObject) {
    acc.objects++;
    const seenHere = new Set<string>();
    for (const [k, x] of v.entries) {
      let p = acc.props.get(k);
      if (!p) acc.props.set(k, (p = { acc: newAcc(), seen: 0 }));
      if (!seenHere.has(k)) {
        p.seen++;
        seenHere.add(k);
      }
      add(p.acc, x, formats);
    }
  }
}

function emit(acc: Acc): Schema {
  let types = acc.types;
  if (types.includes('integer') && types.includes('number')) types = types.filter((t) => t !== 'integer');
  const out: Schema = { type: types.length === 1 ? types[0] : types };
  if (types.includes('string') && acc.format) out.format = acc.format;
  if (types.includes('object')) {
    const properties: Schema = {};
    const required: string[] = [];
    for (const [k, p] of acc.props) {
      properties[k] = emit(p.acc);
      if (p.seen === acc.objects) required.push(k);
    }
    out.properties = properties;
    if (required.length > 0) out.required = required;
  }
  if (types.includes('array') && acc.items) out.items = emit(acc.items);
  return out;
}

/** The schema of one document. Linear in its size, like the parser. */
export function generateSchema(root: JsonValue, opts: SchemaOptions = {}): Schema {
  const acc = newAcc();
  add(acc, root, opts.formats ?? true);
  return { $schema: SCHEMA_DIALECT, ...emit(acc) };
}
