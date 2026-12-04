/**
 * Unit conversion for the Unit Converter.
 *
 * Every linear unit is stored as its size in the quantity's base unit, using
 * the exact legal definitions (the inch is 0.0254 m and the pound 0.45359237 kg
 * by the 1959 agreement), so a conversion is two multiplications and never a
 * chain of rounded factors. Temperature is the one quantity whose scales do not
 * share a zero, so it goes through kelvin with an offset as well as a factor.
 */

export type QuantityId = 'length' | 'mass' | 'volume' | 'area' | 'speed' | 'temperature' | 'data' | 'time';

export interface Unit {
  id: string;
  name: string;
  symbol: string;
  /** Size of one of this unit in the base unit. For temperature, the kelvin per degree. */
  factor: number;
  /** Temperature only: kelvin at this scale's zero. */
  offset?: number;
}

export interface Quantity {
  id: QuantityId;
  name: string;
  units: readonly Unit[];
  /** The two units shown first: the one people usually type, and its usual partner. */
  defaults: [string, string];
}

const IN = 0.0254;
const FT = 12 * IN;
const YD = 3 * FT;
const MI = 1760 * YD;
const LB = 0.45359237;
const GAL_US = 231 * IN ** 3 * 1000; // litres
const GAL_UK = 4.54609;

export const QUANTITIES: readonly Quantity[] = [
  {
    id: 'length',
    name: 'Length',
    defaults: ['m', 'ft'],
    units: [
      { id: 'mm', name: 'Millimetre', symbol: 'mm', factor: 0.001 },
      { id: 'cm', name: 'Centimetre', symbol: 'cm', factor: 0.01 },
      { id: 'm', name: 'Metre', symbol: 'm', factor: 1 },
      { id: 'km', name: 'Kilometre', symbol: 'km', factor: 1000 },
      { id: 'in', name: 'Inch', symbol: 'in', factor: IN },
      { id: 'ft', name: 'Foot', symbol: 'ft', factor: FT },
      { id: 'yd', name: 'Yard', symbol: 'yd', factor: YD },
      { id: 'mi', name: 'Mile', symbol: 'mi', factor: MI },
      { id: 'nmi', name: 'Nautical mile', symbol: 'nmi', factor: 1852 },
    ],
  },
  {
    id: 'mass',
    name: 'Weight',
    defaults: ['kg', 'lb'],
    units: [
      { id: 'mg', name: 'Milligram', symbol: 'mg', factor: 1e-6 },
      { id: 'g', name: 'Gram', symbol: 'g', factor: 0.001 },
      { id: 'kg', name: 'Kilogram', symbol: 'kg', factor: 1 },
      { id: 't', name: 'Tonne', symbol: 't', factor: 1000 },
      { id: 'oz', name: 'Ounce', symbol: 'oz', factor: LB / 16 },
      { id: 'lb', name: 'Pound', symbol: 'lb', factor: LB },
      { id: 'st', name: 'Stone', symbol: 'st', factor: 14 * LB },
      { id: 'ton-us', name: 'US ton', symbol: 'US ton', factor: 2000 * LB },
      { id: 'ton-uk', name: 'Imperial ton', symbol: 'UK ton', factor: 2240 * LB },
    ],
  },
  {
    id: 'volume',
    name: 'Volume',
    defaults: ['l', 'gal-us'],
    units: [
      { id: 'ml', name: 'Millilitre', symbol: 'ml', factor: 0.001 },
      { id: 'l', name: 'Litre', symbol: 'l', factor: 1 },
      { id: 'm3', name: 'Cubic metre', symbol: 'm³', factor: 1000 },
      { id: 'tsp-us', name: 'US teaspoon', symbol: 'tsp', factor: GAL_US / 768 },
      { id: 'tbsp-us', name: 'US tablespoon', symbol: 'tbsp', factor: GAL_US / 256 },
      { id: 'floz-us', name: 'US fluid ounce', symbol: 'US fl oz', factor: GAL_US / 128 },
      { id: 'cup-us', name: 'US cup', symbol: 'cup', factor: GAL_US / 16 },
      { id: 'pt-us', name: 'US pint', symbol: 'US pt', factor: GAL_US / 8 },
      { id: 'qt-us', name: 'US quart', symbol: 'US qt', factor: GAL_US / 4 },
      { id: 'gal-us', name: 'US gallon', symbol: 'US gal', factor: GAL_US },
      { id: 'floz-uk', name: 'Imperial fluid ounce', symbol: 'UK fl oz', factor: GAL_UK / 160 },
      { id: 'pt-uk', name: 'Imperial pint', symbol: 'UK pt', factor: GAL_UK / 8 },
      { id: 'gal-uk', name: 'Imperial gallon', symbol: 'UK gal', factor: GAL_UK },
      { id: 'in3', name: 'Cubic inch', symbol: 'in³', factor: IN ** 3 * 1000 },
      { id: 'ft3', name: 'Cubic foot', symbol: 'ft³', factor: FT ** 3 * 1000 },
    ],
  },
  {
    id: 'area',
    name: 'Area',
    defaults: ['m2', 'ft2'],
    units: [
      { id: 'cm2', name: 'Square centimetre', symbol: 'cm²', factor: 1e-4 },
      { id: 'm2', name: 'Square metre', symbol: 'm²', factor: 1 },
      { id: 'ha', name: 'Hectare', symbol: 'ha', factor: 10_000 },
      { id: 'km2', name: 'Square kilometre', symbol: 'km²', factor: 1e6 },
      { id: 'in2', name: 'Square inch', symbol: 'in²', factor: IN ** 2 },
      { id: 'ft2', name: 'Square foot', symbol: 'ft²', factor: FT ** 2 },
      { id: 'yd2', name: 'Square yard', symbol: 'yd²', factor: YD ** 2 },
      { id: 'acre', name: 'Acre', symbol: 'ac', factor: 4840 * YD ** 2 },
      { id: 'mi2', name: 'Square mile', symbol: 'mi²', factor: MI ** 2 },
    ],
  },
  {
    id: 'speed',
    name: 'Speed',
    defaults: ['kmh', 'mph'],
    units: [
      { id: 'ms', name: 'Metres per second', symbol: 'm/s', factor: 1 },
      { id: 'kmh', name: 'Kilometres per hour', symbol: 'km/h', factor: 1000 / 3600 },
      { id: 'mph', name: 'Miles per hour', symbol: 'mph', factor: MI / 3600 },
      { id: 'fts', name: 'Feet per second', symbol: 'ft/s', factor: FT },
      { id: 'kn', name: 'Knot', symbol: 'kn', factor: 1852 / 3600 },
    ],
  },
  {
    id: 'temperature',
    name: 'Temperature',
    defaults: ['c', 'f'],
    units: [
      { id: 'c', name: 'Celsius', symbol: '°C', factor: 1, offset: 273.15 },
      { id: 'f', name: 'Fahrenheit', symbol: '°F', factor: 5 / 9, offset: 273.15 - (32 * 5) / 9 },
      { id: 'k', name: 'Kelvin', symbol: 'K', factor: 1, offset: 0 },
      { id: 'r', name: 'Rankine', symbol: '°R', factor: 5 / 9, offset: 0 },
    ],
  },
  {
    id: 'data',
    name: 'Data size',
    defaults: ['gb', 'gib'],
    units: [
      { id: 'bit', name: 'Bit', symbol: 'bit', factor: 1 / 8 },
      { id: 'byte', name: 'Byte', symbol: 'B', factor: 1 },
      { id: 'kb', name: 'Kilobyte (1000)', symbol: 'kB', factor: 1e3 },
      { id: 'mb', name: 'Megabyte (1000²)', symbol: 'MB', factor: 1e6 },
      { id: 'gb', name: 'Gigabyte (1000³)', symbol: 'GB', factor: 1e9 },
      { id: 'tb', name: 'Terabyte (1000⁴)', symbol: 'TB', factor: 1e12 },
      { id: 'kib', name: 'Kibibyte (1024)', symbol: 'KiB', factor: 1024 },
      { id: 'mib', name: 'Mebibyte (1024²)', symbol: 'MiB', factor: 1024 ** 2 },
      { id: 'gib', name: 'Gibibyte (1024³)', symbol: 'GiB', factor: 1024 ** 3 },
      { id: 'tib', name: 'Tebibyte (1024⁴)', symbol: 'TiB', factor: 1024 ** 4 },
    ],
  },
  {
    id: 'time',
    name: 'Time',
    defaults: ['h', 'min'],
    units: [
      { id: 'ms', name: 'Millisecond', symbol: 'ms', factor: 0.001 },
      { id: 's', name: 'Second', symbol: 's', factor: 1 },
      { id: 'min', name: 'Minute', symbol: 'min', factor: 60 },
      { id: 'h', name: 'Hour', symbol: 'h', factor: 3600 },
      { id: 'day', name: 'Day', symbol: 'd', factor: 86_400 },
      { id: 'week', name: 'Week', symbol: 'wk', factor: 604_800 },
      { id: 'year', name: 'Year (365.25 days)', symbol: 'yr', factor: 365.25 * 86_400 },
    ],
  },
];

export function quantityById(id: QuantityId): Quantity {
  const q = QUANTITIES.find((x) => x.id === id);
  if (!q) throw new Error(`Unknown quantity: ${id}`);
  return q;
}

export function isQuantityId(id: unknown): id is QuantityId {
  return QUANTITIES.some((q) => q.id === id);
}

function unitOf(q: Quantity, id: string): Unit {
  const u = q.units.find((x) => x.id === id);
  if (!u) throw new Error(`Unknown unit "${id}" for ${q.name.toLowerCase()}.`);
  return u;
}

function toBase(value: number, u: Unit): number {
  return value * u.factor + (u.offset ?? 0);
}

function fromBase(base: number, u: Unit): number {
  return (base - (u.offset ?? 0)) / u.factor;
}

export function convert(value: number, quantity: QuantityId, from: string, to: string): number {
  const q = quantityById(quantity);
  const base = toBase(value, unitOf(q, from));
  if (quantity === 'temperature' && base < -1e-9) throw new Error('That is below absolute zero (0 K, -273.15 °C), which no temperature can be.');
  return fromBase(base, unitOf(q, to));
}

export function convertAll(value: number, quantity: QuantityId, from: string): { unit: Unit; value: number }[] {
  return quantityById(quantity).units.map((unit) => ({ unit, value: convert(value, quantity, from, unit.id) }));
}

/** A converted value for reading: up to 10 significant digits, scientific only when tiny or huge. */
export function formatConverted(n: number): string {
  if (n === 0) return '0';
  const abs = Math.abs(n);
  if (abs >= 1e15 || abs < 1e-6) return n.toExponential(6).replace(/\.?0+e/, 'e');
  return Number(n.toPrecision(10)).toLocaleString('en-US', { maximumFractionDigits: 10 });
}
