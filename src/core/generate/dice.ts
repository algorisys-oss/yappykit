/**
 * Dice notation (3d6+2, d20, 4d6kh3, 2d20kl1, d%) and fair rolls.
 *
 * Every die comes from random.ts's randomBelow, which draws from
 * crypto.getRandomValues and throws away the uneven tail, so a d6 is not
 * nudged towards low faces the way byte % 6 would be.
 */
import { cryptoBytes, randomBelow, type RandomBytes } from './random';

export type DiceTerm =
  | { kind: 'dice'; sign: 1 | -1; count: number; sides: number; keep: { highest: boolean; n: number } | null; text: string }
  | { kind: 'flat'; sign: 1 | -1; value: number; text: string };

export interface RolledGroup {
  text: string;
  sign: 1 | -1;
  rolls: number[];
  /** Same length as rolls; false for a die that kh, kl, dh or dl dropped. */
  kept: boolean[];
  subtotal: number;
}

export interface DiceRoll extends DiceStats {
  total: number;
  groups: RolledGroup[];
  /** The flat numbers added or taken away, together. */
  modifier: number;
  /** "3d6 [1, 6, 3] + 2 = 12", with dropped dice in brackets. */
  breakdown: string;
}

const MAX_PER_GROUP = 100;
const MAX_DICE = 500;
const MAX_SIDES = 1000;
const MAX_FLAT = 1_000_000;
const TERM = /([+-]?)(?:(\d*)d(\d+|%)(?:(kh|kl|k|dh|dl)(\d+))?|(\d+))/y;

export function parseDice(text: string): DiceTerm[] {
  // Spaces may sit around + and − and before a keep; anywhere else ("2d6 3") they hide a typo.
  const typed = text.trim().toLowerCase().replace(/\s*([+-])\s*/g, '$1').replace(/\s+(?=k|d[hl])/g, '');
  if (typed === '') throw new Error('Type some dice, such as 3d6+2 or d20.');
  const bad = `"${text.trim()}" is not dice notation. Try 3d6+2, d20 or 4d6kh3.`;
  const terms: DiceTerm[] = [];
  let total = 0;
  TERM.lastIndex = 0;
  while (TERM.lastIndex < typed.length) {
    const start = TERM.lastIndex;
    const m = TERM.exec(typed);
    // Every term after the first needs its + or −.
    if (!m || (terms.length > 0 && m[1] === '')) throw new Error(bad);
    const sign = m[1] === '-' ? -1 : 1;
    const body = typed.slice(start + m[1]!.length, TERM.lastIndex);
    if (m[6] !== undefined) {
      const value = Number(m[6]);
      if (value > MAX_FLAT) throw new Error(`Keep added numbers under ${MAX_FLAT.toLocaleString('en')}.`);
      terms.push({ kind: 'flat', sign, value, text: body });
      continue;
    }
    const count = m[2] === '' ? 1 : Number(m[2]);
    const sides = m[3] === '%' ? 100 : Number(m[3]);
    if (count < 1) throw new Error('Roll at least one die.');
    if (count > MAX_PER_GROUP) throw new Error(`Roll at most ${MAX_PER_GROUP} dice in one group.`);
    if (sides < 2) throw new Error('A die needs at least 2 sides.');
    if (sides > MAX_SIDES) throw new Error(`A die can have at most ${MAX_SIDES.toLocaleString('en')} sides here.`);
    let keep: { highest: boolean; n: number } | null = null;
    if (m[4]) {
      const n = Number(m[5]);
      const dropping = m[4][0] === 'd';
      if (n > count || (dropping && n >= count)) {
        throw new Error(`${body} ${dropping ? 'drops' : 'keeps'} ${n}, but there are only ${count} dice.`);
      }
      if (!dropping && n < 1) throw new Error('Keep at least one die.');
      // Dropping the lowest is keeping the highest of the rest, and the other way round.
      keep = dropping ? { highest: m[4] === 'dl', n: count - n } : { highest: m[4] !== 'kl', n };
    }
    total += count;
    if (total > MAX_DICE) throw new Error(`Roll at most ${MAX_DICE} dice at once.`);
    terms.push({ kind: 'dice', sign, count, sides, keep, text: body });
  }
  return terms;
}

function keptMask(rolls: readonly number[], keep: { highest: boolean; n: number }): boolean[] {
  const order = rolls.map((v, i) => ({ v, i })).sort((x, y) => (keep.highest ? y.v - x.v : x.v - y.v) || x.i - y.i);
  const mask = rolls.map(() => false);
  for (const { i } of order.slice(0, keep.n)) mask[i] = true;
  return mask;
}

export interface DiceStats {
  min: number;
  max: number;
  /** The long-run average; null when dice are kept or dropped, where it has no simple formula. */
  average: number | null;
}

/** What a notation can produce, known before anything is rolled. */
export function diceStats(terms: readonly DiceTerm[]): DiceStats {
  let min = 0;
  let max = 0;
  let average: number | null = 0;
  for (const t of terms) {
    if (t.kind === 'flat') {
      min += t.sign * t.value;
      max += t.sign * t.value;
      if (average !== null) average += t.sign * t.value;
      continue;
    }
    const n = t.keep ? t.keep.n : t.count;
    min += t.sign > 0 ? n : -n * t.sides;
    max += t.sign > 0 ? n * t.sides : -n;
    average = t.keep || average === null ? null : average + (t.sign * t.count * (t.sides + 1)) / 2;
  }
  return { min, max, average };
}

export function rollDice(text: string, bytes: RandomBytes = cryptoBytes): DiceRoll {
  const terms = parseDice(text);
  const groups: RolledGroup[] = [];
  let modifier = 0;
  const parts: string[] = [];
  for (const t of terms) {
    const op = t.sign < 0 ? '- ' : parts.length > 0 ? '+ ' : '';
    if (t.kind === 'flat') {
      modifier += t.sign * t.value;
      parts.push(`${op}${t.value}`);
      continue;
    }
    const rolls = Array.from({ length: t.count }, () => randomBelow(t.sides, bytes) + 1);
    const kept = t.keep ? keptMask(rolls, t.keep) : rolls.map(() => true);
    const subtotal = rolls.reduce((s, v, i) => s + (kept[i] ? v : 0), 0);
    groups.push({ text: t.text, sign: t.sign, rolls, kept, subtotal });
    parts.push(`${op}${t.text} [${rolls.map((v, i) => (kept[i] ? `${v}` : `(${v})`)).join(', ')}]`);
  }
  const total = groups.reduce((s, g) => s + g.sign * g.subtotal, modifier);
  return { total, groups, modifier, ...diceStats(terms), breakdown: `${parts.join(' ')} = ${total}` };
}

export function flipCoins(count: number, bytes: RandomBytes = cryptoBytes): ('Heads' | 'Tails')[] {
  return Array.from({ length: count }, () => (randomBelow(2, bytes) === 0 ? 'Heads' : 'Tails'));
}
