/**
 * Which pack is better value: every pack's price per kilogram, litre or piece.
 *
 * Sizes are turned into one base unit per kind (kg, l, piece) before dividing,
 * so a 500 g bag and a 1 kg bag compare directly. Packs of different kinds
 * (a weight and a volume) cannot be compared without a density, so that is
 * refused rather than guessed.
 */

export type UnitKind = 'weight' | 'volume' | 'count';

export interface UnitDef {
  id: string;
  label: string;
  kind: UnitKind;
  /** How many base units (kg, l, piece) one of this unit is. */
  toBase: number;
}

export const UNITS: readonly UnitDef[] = [
  { id: 'g', label: 'g', kind: 'weight', toBase: 0.001 },
  { id: 'kg', label: 'kg', kind: 'weight', toBase: 1 },
  { id: 'oz', label: 'oz', kind: 'weight', toBase: 0.028349523125 },
  { id: 'lb', label: 'lb', kind: 'weight', toBase: 0.45359237 },
  { id: 'ml', label: 'ml', kind: 'volume', toBase: 0.001 },
  { id: 'cl', label: 'cl', kind: 'volume', toBase: 0.01 },
  { id: 'l', label: 'litres', kind: 'volume', toBase: 1 },
  { id: 'floz', label: 'fl oz (US)', kind: 'volume', toBase: 0.0295735295625 },
  { id: 'gal', label: 'gallons (US)', kind: 'volume', toBase: 3.785411784 },
  { id: 'piece', label: 'pieces', kind: 'count', toBase: 1 },
];

const BASE: Record<UnitKind, string> = { weight: 'kg', volume: 'l', count: 'piece' };

export interface Pack {
  price: number;
  size: number;
  unit: string;
}

export interface PackResult {
  perBase: number;
  /** How much dearer per unit than the cheapest, in percent; 0 for the cheapest. */
  overBestPct: number;
}

export interface Comparison {
  base: string;
  kind: UnitKind;
  packs: PackResult[];
  cheapest: number;
  tied: number[];
}

export function unitDef(id: string): UnitDef {
  const u = UNITS.find((x) => x.id === id);
  if (!u) throw new Error(`Unknown unit "${id}".`);
  return u;
}

export function comparePacks(packs: readonly Pack[]): Comparison {
  if (packs.length === 0) throw new Error('Add at least one pack.');
  const defs = packs.map((p) => unitDef(p.unit));
  const kind = defs[0]!.kind;
  if (defs.some((d) => d.kind !== kind)) {
    throw new Error('These packs cannot be compared: some are sold by weight, some by volume or by the piece. Use one kind of unit for all of them.');
  }
  const per = packs.map((p, i) => {
    if (!(p.size > 0)) throw new Error(`Pack ${i + 1} needs a size above zero.`);
    return p.price / (p.size * defs[i]!.toBase);
  });
  const best = Math.min(...per);
  const close = (a: number, b: number) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));
  const tied = per.flatMap((v, i) => (close(v, best) ? [i] : []));
  return {
    base: BASE[kind],
    kind,
    packs: per.map((v) => ({ perBase: v, overBestPct: best > 0 ? (v / best - 1) * 100 : 0 })),
    cheapest: tied[0]!,
    tied,
  };
}
