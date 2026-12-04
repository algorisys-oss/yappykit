/**
 * The Random Picker: read a pasted list and draw from it without putting picks
 * back, using random.ts's crypto source.
 */
import { cryptoBytes, randomBelow, type RandomBytes } from './random';

/** Enough for a big raffle; past it the list box itself gets slow to type in. */
export const MAX_ITEMS = 10_000;

export function parseItems(text: string, options: { dedupe?: boolean } = {}): string[] {
  const pieces = text.includes('\n') ? text.split(/\r?\n/) : text.split(',');
  let items = pieces.map((s) => s.trim()).filter(Boolean);
  if (options.dedupe) {
    const seen = new Set<string>();
    items = items.filter((s) => {
      const k = s.toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }
  if (items.length > MAX_ITEMS) {
    throw new Error(`That list has ${items.length.toLocaleString('en')} entries. The picker takes up to ${MAX_ITEMS.toLocaleString('en')}.`);
  }
  return items;
}

/** A partial Fisher-Yates shuffle: every entry is equally likely, and none is picked twice. */
export function pickItems<T>(items: readonly T[], count: number, bytes: RandomBytes = cryptoBytes): T[] {
  if (items.length === 0) throw new Error('Add some entries to pick from, one per line.');
  if (count > items.length) {
    throw new Error(`You asked for ${count} picks, but the list has only ${items.length} ${items.length === 1 ? 'entry' : 'entries'}.`);
  }
  const pool = [...items];
  for (let i = 0; i < count; i++) {
    const j = i + randomBelow(pool.length - i, bytes);
    [pool[i], pool[j]] = [pool[j]!, pool[i]!];
  }
  return pool.slice(0, count);
}
