import { cryptoBytes, randomBelow, type RandomBytes } from './random';
import { uuidV4 } from './uuid';

/**
 * Fake records from a one-field-per-line schema:
 *
 *   id: id
 *   name: fullName
 *   age: int(18, 90)
 *
 * Names and cities come from short bundled lists. Email addresses only ever
 * use example.com, example.org and example.net, which RFC 2606 reserves, so
 * test data can never mail a real person.
 */

export class MockSchemaError extends Error {
  override name = 'MockSchemaError';
}

export interface MockField {
  name: string;
  type: string;
  args: string[];
}

export const MOCK_TYPES = [
  { type: 'id', example: 'id', note: '1, 2, 3 and so on' },
  { type: 'uuid', example: 'uuid', note: 'a random version 4 UUID' },
  { type: 'int', example: 'int(1, 100)', note: 'a whole number, both ends included' },
  { type: 'float', example: 'float(0, 5, 2)', note: 'a decimal with that many places' },
  { type: 'bool', example: 'bool', note: 'true or false' },
  { type: 'pick', example: 'pick(free, pro, team)', note: 'one of the values given' },
  { type: 'firstName', example: 'firstName', note: '' },
  { type: 'lastName', example: 'lastName', note: '' },
  { type: 'fullName', example: 'fullName', note: '' },
  { type: 'email', example: 'email', note: 'matches the record’s name if it has one' },
  { type: 'word', example: 'word', note: '' },
  { type: 'sentence', example: 'sentence', note: '' },
  { type: 'date', example: 'date(2024-01-01, 2024-12-31)', note: 'YYYY-MM-DD' },
  { type: 'datetime', example: 'datetime', note: 'an ISO 8601 time in UTC' },
  { type: 'city', example: 'city', note: '' },
  { type: 'country', example: 'country', note: 'a two-letter ISO code' },
  { type: 'color', example: 'color', note: 'a hex colour such as #3d5afe' },
] as const;

const TYPES = new Set<string>(MOCK_TYPES.map((t) => t.type));

const FIRST = ['Ada', 'Amara', 'Ben', 'Carlos', 'Chen', 'Dana', 'Emil', 'Fatima', 'Grace', 'Hiro', 'Ines', 'Jamal', 'Kai', 'Lena', 'Maya', 'Noah', 'Olga', 'Priya', 'Quinn', 'Ravi', 'Sara', 'Tomas', 'Uma', 'Victor', 'Wen', 'Yara', 'Zoe'];
const LAST = ['Adams', 'Bauer', 'Costa', 'Dubois', 'Evans', 'Fischer', 'Garcia', 'Haddad', 'Ito', 'Jensen', 'Kim', 'Lopez', 'Moreau', 'Nakamura', 'Okafor', 'Patel', 'Rossi', 'Silva', 'Tanaka', 'Usman', 'Varga', 'Weber', 'Young', 'Zhang'];
const WORDS = ['apple', 'river', 'quiet', 'orbit', 'maple', 'signal', 'copper', 'lantern', 'meadow', 'pixel', 'harbor', 'velvet', 'ember', 'canyon', 'tidal', 'cobalt', 'willow', 'summit', 'prism', 'fable'];
const CITIES = ['Lisbon', 'Nairobi', 'Osaka', 'Toronto', 'Lagos', 'Berlin', 'Lima', 'Pune', 'Seoul', 'Melbourne', 'Austin', 'Krakow', 'Bogota', 'Hanoi', 'Cairo', 'Oslo'];
const COUNTRIES = ['PT', 'KE', 'JP', 'CA', 'NG', 'DE', 'PE', 'IN', 'KR', 'AU', 'US', 'PL', 'CO', 'VN', 'EG', 'NO'];
const DOMAINS = ['example.com', 'example.org', 'example.net'];

export const MAX_RECORDS = 10_000;

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function parseSchema(text: string): MockField[] {
  const fields: MockField[] = [];
  text.split('\n').forEach((raw, i) => {
    const line = raw.trim();
    if (!line || line.startsWith('#')) return;
    const n = i + 1;
    const fail = (why: string): never => {
      throw new MockSchemaError(`Line ${n}: ${why}`);
    };
    const m = /^([^:]+):\s*([A-Za-z]+)\s*(?:\((.*)\))?\s*$/.exec(line);
    if (!m) fail('write each field as "name: type", for example "age: int(18, 90)".');
    const name = m![1]!.trim();
    const type = m![2]!;
    const args = m![3] === undefined ? [] : m![3]!.split(',').map((a) => a.trim()).filter(Boolean);
    if (!TYPES.has(type)) fail(`"${type}" is not a type. Types are: ${[...TYPES].join(', ')}.`);
    if (fields.some((f) => f.name === name)) fail(`"${name}" is already a field.`);

    if (type === 'pick' && args.length === 0) fail('pick needs at least one value, for example pick(red, green).');
    if (type === 'int' || type === 'float') {
      const [lo, hi, places] = args.map(Number);
      if (args.length && (args.length < 2 || !Number.isFinite(lo) || !Number.isFinite(hi))) {
        fail(`${type} takes two numbers, the smallest and the largest.`);
      }
      if (args.length >= 2 && lo! > hi!) fail(`the first number must be the smaller one.`);
      if (type === 'int' && args.length && (!Number.isInteger(lo) || !Number.isInteger(hi))) fail('int takes whole numbers.');
      if (args.length >= 2 && (hi! - lo!) * 10 ** (places ?? (type === 'float' ? 2 : 0)) >= 2 ** 32) {
        fail('that range is too wide to draw from evenly; narrow it or use fewer decimal places.');
      }
      if (args.length === 3 && (!Number.isInteger(places) || places! < 0 || places! > 10)) fail('decimal places must be 0 to 10.');
    }
    if (type === 'date' && args.length) {
      if (args.length !== 2 || !args.every((a) => ISO_DATE.test(a) && !Number.isNaN(Date.parse(a)))) {
        fail('date takes two dates written YYYY-MM-DD.');
      }
      if (args[0]! > args[1]!) fail('the first date must be the earlier one.');
    }
    fields.push({ name, type, args });
  });
  return fields;
}

type Value = string | number | boolean;

export function mockRecords(fields: MockField[], count: number, bytes: RandomBytes = cryptoBytes): Record<string, Value>[] {
  if (!Number.isInteger(count) || count < 1 || count > MAX_RECORDS) {
    throw new MockSchemaError(`Ask for 1 to ${MAX_RECORDS.toLocaleString('en')} records.`);
  }
  const pick = <T>(list: readonly T[]) => list[randomBelow(list.length, bytes)]!;
  /** Uniform over [lo, hi] in steps of 10^-places, so the ends really occur. */
  const between = (lo: number, hi: number, places: number) => {
    const scale = 10 ** places;
    const steps = Math.round((hi - lo) * scale);
    return Math.round(lo * scale + randomBelow(steps + 1, bytes)) / scale;
  };

  const rows: Record<string, Value>[] = [];
  for (let i = 0; i < count; i++) {
    const first = pick(FIRST);
    const last = pick(LAST);
    const row: Record<string, Value> = {};
    for (const f of fields) {
      const a = f.args;
      switch (f.type) {
        case 'id': row[f.name] = i + 1; break;
        case 'uuid': row[f.name] = uuidV4(bytes); break;
        case 'int': row[f.name] = between(a.length ? Number(a[0]) : 0, a.length ? Number(a[1]) : 1000, 0); break;
        case 'float': row[f.name] = between(a.length ? Number(a[0]) : 0, a.length ? Number(a[1]) : 1, a[2] === undefined ? 2 : Number(a[2])); break;
        case 'bool': row[f.name] = randomBelow(2, bytes) === 1; break;
        case 'pick': row[f.name] = pick(a); break;
        case 'firstName': row[f.name] = first; break;
        case 'lastName': row[f.name] = last; break;
        case 'fullName': row[f.name] = `${first} ${last}`; break;
        case 'email': {
          const n = randomBelow(100, bytes);
          row[f.name] = `${first.toLowerCase()}.${last.toLowerCase()}${n < 50 ? '' : n}@${pick(DOMAINS)}`;
          break;
        }
        case 'word': row[f.name] = pick(WORDS); break;
        case 'sentence': {
          const w = Array.from({ length: 4 + randomBelow(6, bytes) }, () => pick(WORDS)).join(' ');
          row[f.name] = `${w[0]!.toUpperCase()}${w.slice(1)}.`;
          break;
        }
        case 'date':
        case 'datetime': {
          const lo = a.length ? Date.parse(a[0]!) : Date.UTC(2020, 0, 1);
          const hi = a.length ? Date.parse(a[1]!) : Date.UTC(2026, 0, 1);
          if (f.type === 'date') {
            const day = 86_400_000;
            const d = lo + randomBelow(Math.floor((hi - lo) / day) + 1, bytes) * day;
            row[f.name] = new Date(d).toISOString().slice(0, 10);
          } else {
            const s = Math.floor(lo / 1000) + randomBelow(Math.floor((hi - lo) / 1000) + 1, bytes);
            row[f.name] = new Date(s * 1000).toISOString().replace('.000', '');
          }
          break;
        }
        case 'city': row[f.name] = pick(CITIES); break;
        case 'country': row[f.name] = pick(COUNTRIES); break;
        case 'color': row[f.name] = `#${Array.from(bytes(3), (x) => x.toString(16).padStart(2, '0')).join('')}`; break;
      }
    }
    rows.push(row);
  }
  return rows;
}
