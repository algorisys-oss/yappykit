/**
 * Shared pieces of the "wrapped" viewers: named files in, per-year summaries
 * out. Hours and weekdays are in the browser's own time zone, since the
 * exports record UTC and people think of their evenings locally.
 */
export interface NamedText {
  name: string;
  text: string;
}

/** The top `n` of a tally, largest first, ties by name. */
export function top<T extends { name: string }>(items: Iterable<T>, n: number, by: (t: T) => number): T[] {
  return [...items].sort((a, b) => by(b) - by(a) || a.name.localeCompare(b.name)).slice(0, n);
}

/** Adds one event to the 24 hour and 7 weekday buckets (Monday first). */
export function addTime(hours: number[], weekdays: number[], at: number, weight: number) {
  const d = new Date(at);
  const h = d.getHours(), w = (d.getDay() + 6) % 7;
  hours[h] = (hours[h] ?? 0) + weight;
  weekdays[w] = (weekdays[w] ?? 0) + weight;
}

export const yearOf = (at: number) => new Date(at).getFullYear();

/** "2025-03-01 10:00" or "2025-03-01 10:00:00", which the exports write in UTC without saying so. */
export function utcStamp(s: string): number {
  return Date.parse(`${s.trim().replace(' ', 'T')}${s.length <= 16 ? ':00' : ''}Z`);
}

export const baseName = (path: string) => path.slice(path.lastIndexOf('/') + 1);
