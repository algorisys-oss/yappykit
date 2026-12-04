/**
 * TypeScript interfaces inferred from one sample document.
 *
 * Each object becomes an interface named after its key (address → Address;
 * the items of users → User). All items of an array are merged: a key missing
 * from some is optional, and differing values become a union. Two objects of
 * the same shape share one interface; two different shapes that want the same
 * name get Item and Item2. Numbers are all `number`, big ones included,
 * because that is what JSON.parse gives the code that reads the data.
 */
import { JsonNumber, JsonObject, type JsonValue } from './parse';

export interface TypeScriptOptions {
  /** Name of the top-level type. Default Root. */
  rootName?: string;
}

const IDENT = /^[A-Za-z_$][\w$]*$/;

/** first name → FirstName, x-id → XId; a name that would start with a digit gets a T in front. */
export function pascalCase(s: string): string {
  const words = s.match(/[A-Za-z0-9]+/g) ?? [];
  const name = words.map((w) => w[0]!.toUpperCase() + w.slice(1)).join('');
  if (!name) return 'Item';
  return /^\d/.test(name) ? `T${name}` : name;
}

/** The name for one item of an array under this key: users → User, categories → Category, data → DataItem. */
function itemName(key: string): string {
  const base = pascalCase(key);
  if (/[^aeiou]ies$/i.test(base)) return base.slice(0, -3) + 'y';
  if (/[^s]s$/i.test(base)) return base.slice(0, -1);
  return `${base}Item`;
}

class Builder {
  /** Interface bodies in the order they were started; null where one turned out to repeat an earlier shape. */
  readonly blocks: (string | null)[] = [];
  readonly bySignature = new Map<string, string>();
  readonly used = new Set<string>();

  constructor(reserved: string) {
    this.used.add(reserved);
  }

  unique(name: string): string {
    if (!this.used.has(name)) return name;
    let n = 2;
    while (this.used.has(`${name}${n}`)) n++;
    return `${name}${n}`;
  }

  /** The type of a slot that held all of these values. */
  typeOf(values: JsonValue[], hint: string): string {
    if (values.length === 0) return 'unknown';
    const objects = values.filter((v): v is JsonObject => v instanceof JsonObject);
    const arrays = values.filter((v): v is JsonValue[] => Array.isArray(v));
    const parts: string[] = [];
    if (objects.length > 0) parts.push(this.iface(objects, hint));
    if (arrays.length > 0) {
      const item = this.typeOf(arrays.flat(), itemName(hint));
      parts.push(item.includes(' | ') ? `(${item})[]` : `${item}[]`);
    }
    if (values.some((v) => typeof v === 'string')) parts.push('string');
    if (values.some((v) => v instanceof JsonNumber)) parts.push('number');
    if (values.some((v) => typeof v === 'boolean')) parts.push('boolean');
    if (values.includes(null)) parts.push('null');
    return parts.join(' | ');
  }

  /** One interface for all these objects, named `name` (or a numbered variant), or the earlier one with the same shape. */
  iface(objects: JsonObject[], name: string, fixed = false): string {
    const slot = this.blocks.push(null) - 1;
    const keys: string[] = [];
    const valuesByKey = new Map<string, JsonValue[]>();
    const countByKey = new Map<string, number>();
    for (const o of objects) {
      const seen = new Set<string>();
      for (const [k, v] of o.entries) {
        if (!valuesByKey.has(k)) {
          keys.push(k);
          valuesByKey.set(k, []);
        }
        valuesByKey.get(k)!.push(v);
        if (!seen.has(k)) countByKey.set(k, (countByKey.get(k) ?? 0) + 1);
        seen.add(k);
      }
    }
    const lines = keys.map((k) => {
      const optional = countByKey.get(k)! < objects.length ? '?' : '';
      const key = IDENT.test(k) ? k : JSON.stringify(k);
      return `  ${key}${optional}: ${this.typeOf(valuesByKey.get(k)!, pascalCase(k))};`;
    });
    const signature = lines.join('\n');
    const existing = this.bySignature.get(signature);
    if (existing && !fixed) return existing;
    const final = fixed ? name : this.unique(name);
    this.used.add(final);
    this.bySignature.set(signature, final);
    this.blocks[slot] = `export interface ${final} {\n${signature}${signature ? '\n' : ''}}`;
    return final;
  }
}

/** Interfaces for one document, ready to paste into a .ts file. */
export function jsonToTypeScript(root: JsonValue, opts: TypeScriptOptions = {}): string {
  const rootName = pascalCase(opts.rootName?.trim() || 'Root');
  const b = new Builder(rootName);
  if (root instanceof JsonObject) {
    b.iface([root], rootName, true);
  } else {
    const slot = b.blocks.push(null) - 1;
    // A top-level array's items are named from the root: Order → OrderItem.
    const type = b.typeOf([root], rootName);
    b.blocks[slot] = `export type ${rootName} = ${type};`;
  }
  return b.blocks.filter((x): x is string => x !== null).join('\n\n') + '\n';
}
