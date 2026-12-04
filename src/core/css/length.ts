/**
 * CSS lengths as people type them ("18px", "1.125rem", "24"), and the px, rem
 * and em arithmetic the design calculators share.
 *
 * rem is measured against the root (html) font size and em against the
 * parent's, so the two only agree when nothing in between changes the size.
 */

export interface Length<U extends string = LengthUnit> {
  value: number;
  unit: U;
}

export type LengthUnit = 'px' | 'rem' | 'em';

const LENGTH = /^([+-]?(?:\d+\.?\d*|\.\d+))\s*([a-z%]*)$/i;

/**
 * A number and its unit, or null for an empty box. A bare number takes the
 * first allowed unit, which is px unless the caller says otherwise.
 */
export function parseLength<U extends string = LengthUnit>(
  text: string,
  units: readonly U[] = ['px', 'rem', 'em'] as unknown as readonly U[],
): Length<U> | null {
  const typed = text.trim().replace(/[,_]/g, '');
  if (typed === '') return null;
  const m = LENGTH.exec(typed);
  if (!m) throw new Error(`"${text.trim()}" is not a size. Type a number and a unit, such as 18px.`);
  const unit = (m[2]!.toLowerCase() || units[0]) as U;
  if (!units.includes(unit)) {
    const list = units.length > 1 ? `${units.slice(0, -1).join(', ')} or ${units[units.length - 1]}` : units[0];
    throw new Error(`Use ${list}. "${m[2]}" is not one of them here.`);
  }
  return { value: Number(m[1]), unit };
}

/** The same length in px, rem and em. `parent` is the parent's font size in px, which em is measured against. */
export function convertLength(length: Length, root: number, parent = root): { px: number; rem: number; em: number } {
  if (!(root > 0) || !(parent > 0)) throw new Error('The font size must be more than zero pixels.');
  const px = length.unit === 'px' ? length.value : length.value * (length.unit === 'rem' ? root : parent);
  return { px, rem: px / root, em: px / parent };
}

/**
 * A number as CSS wants it: at most `digits` decimals, no grouping, no
 * trailing zeros, and never "-0".
 */
export function cssNumber(n: number, digits = 4): string {
  const rounded = Number(n.toFixed(digits));
  return String(rounded === 0 ? 0 : rounded);
}

/** The sizes people most often reach for in a design, as rem at this root. */
export const COMMON_PX = [10, 12, 13, 14, 15, 16, 18, 20, 24, 28, 32, 36, 40, 48, 56, 64, 72, 96] as const;

export function remTable(root: number, sizes: readonly number[] = COMMON_PX): { px: number; rem: number }[] {
  return sizes.map((px) => ({ px, rem: px / root }));
}
