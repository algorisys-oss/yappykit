/**
 * Reading an amount as a visitor types it into a converter: "5", "6 ft",
 * "70 kg", "-40 °C". A unit typed after the number wins over the one picked in
 * the list, so a visitor can paste "1.5 GiB" and get the answer without
 * touching the controls.
 *
 * Typed units are matched loosely (case, plurals, US spellings, "sq ft"), and
 * where one spelling could be two units the exact printed symbol wins: "ms" is
 * the symbol of the millisecond, and only the internal id of metres per second.
 */
import { QUANTITIES, quantityById, type QuantityId } from './units';

export interface UnitRef {
  quantity: QuantityId;
  unit: string;
}

export interface Amount extends UnitRef {
  value: number;
  /** True when the unit came from the text rather than the list. */
  typedUnit: boolean;
  /** The number as typed, without the unit, so the page can drop a typed unit. */
  number: string;
}

/** Spellings people type that are neither a symbol nor the unit's name. */
const ALIASES: Partial<Record<QuantityId, Record<string, string>>> = {
  length: { feet: 'ft', foot: 'ft', inches: 'in', inch: 'in', meter: 'm', metre: 'm', mile: 'mi', miles: 'mi' },
  mass: { lbs: 'lb', kilo: 'kg', kilos: 'kg', kgs: 'kg', grams: 'g', gm: 'g', tonnes: 't' },
  volume: {
    cc: 'ml', gal: 'gal-us', pint: 'pt-us', pints: 'pt-us', pt: 'pt-us', qt: 'qt-us', quart: 'qt-us', quarts: 'qt-us',
    'fl oz': 'floz-us', floz: 'floz-us', cups: 'cup-us', ltr: 'l',
  },
  area: {
    'sq ft': 'ft2', sqft: 'ft2', 'square feet': 'ft2', 'sq m': 'm2', sqm: 'm2', 'square meters': 'm2', 'square metres': 'm2',
    'sq in': 'in2', 'square inches': 'in2', 'sq yd': 'yd2', 'sq mi': 'mi2', 'sq km': 'km2', acres: 'acre',
  },
  speed: { kph: 'kmh', kmph: 'kmh', kt: 'kn', kts: 'kn', fps: 'fts' },
  temperature: { celcius: 'c' },
  data: { bytes: 'byte', bits: 'bit' },
  time: { sec: 's', secs: 's', mins: 'min', hr: 'h', hrs: 'h' },
};

function norm(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/²/g, '2')
    .replace(/³/g, '3')
    .replace(/°/g, '')
    .replace(/^(degrees|degree|deg)\s+/, '')
    .replace(/\.$/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Every loose spelling of each unit, built once. */
const KEYS = new Map<string, Set<string>>();
for (const q of QUANTITIES) {
  for (const u of q.units) {
    const name = norm(u.name.replace(/\s*\(.*\)/, ''));
    const bare = name.replace(/^(us|imperial) /, '');
    const keys = new Set([norm(u.symbol)]);
    for (const n of [name, bare]) {
      for (const v of [n, n.replace(/metre/g, 'meter').replace(/litre/g, 'liter')]) {
        keys.add(v);
        keys.add(`${v}s`);
      }
    }
    KEYS.set(`${q.id}/${u.id}`, keys);
  }
  for (const [alias, id] of Object.entries(ALIASES[q.id] ?? {})) KEYS.get(`${q.id}/${id}`)!.add(alias);
}

/**
 * The unit a typed word means, searching only `quantities`. Ties go to
 * `prefer`, then to the order of QUANTITIES and of the units within one.
 */
export function findUnit(token: string, quantities: readonly QuantityId[], prefer: QuantityId): UnitRef | null {
  const raw = token.trim();
  const n = norm(raw);
  let best: (UnitRef & { score: number }) | null = null;
  const order = [...quantities].sort((a, b) => Number(b === prefer) - Number(a === prefer));
  for (const qid of order) {
    for (const u of quantityById(qid).units) {
      const score = u.symbol === raw ? 3 : KEYS.get(`${qid}/${u.id}`)!.has(n) ? 2 : u.id === n ? 1 : 0;
      if (score > (best?.score ?? 0)) best = { quantity: qid, unit: u.id, score };
    }
  }
  return best && { quantity: best.quantity, unit: best.unit };
}

const AMOUNT = /^([+-]?(?:\d[\d,_ ]*(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?)\s*(.*)$/i;
const ALL = QUANTITIES.map((q) => q.id);

/**
 * The amount in `text`, or null while it is empty. Throws an Error written for
 * the visitor when the text is not an amount this page can convert.
 */
export function readAmount(
  text: string,
  opts: { quantities: readonly QuantityId[]; prefer: QuantityId; unit: string },
): Amount | null {
  const typed = text.trim();
  if (typed === '') return null;
  const m = AMOUNT.exec(typed);
  if (!m) throw new Error('Start with a number, such as 5 or 5 ft.');
  const number = m[1]!.trim();
  const rest = m[2]!;
  if (/^[\d.,]/.test(rest)) throw new Error(`"${typed}" is not a number. Check the decimal point and separators.`);
  const value = Number(number.replace(/[,_\s]/g, ''));
  if (!Number.isFinite(value)) throw new Error('That number is too large to convert.');

  let ref: UnitRef = { quantity: opts.prefer, unit: opts.unit };
  if (rest !== '') {
    const found = findUnit(rest, opts.quantities, opts.prefer);
    if (!found) {
      const elsewhere = findUnit(rest, ALL, opts.prefer);
      if (elsewhere) {
        const of = quantityById(elsewhere.quantity).name.toLowerCase();
        throw new Error(`"${rest}" is a unit of ${of}, not ${quantityById(opts.prefer).name.toLowerCase()}.`);
      }
      throw new Error(`"${rest}" is not a unit this page knows. Pick one from the list instead.`);
    }
    ref = found;
  }
  if (ref.quantity !== 'temperature' && value < 0) throw new Error(`${quantityById(ref.quantity).name} cannot be negative.`);
  return { value, quantity: ref.quantity, unit: ref.unit, typedUnit: rest !== '', number };
}
