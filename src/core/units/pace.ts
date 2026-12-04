/**
 * Running pace: any two of distance, time and pace give the third.
 *
 * Distances are kept in kilometres and times in seconds; the mile is the exact
 * international mile, 1.609344 km.
 */

export const KM_PER_MILE = 1.609344;

export interface Race {
  id: string;
  name: string;
  km: number;
}

export const RACES: readonly Race[] = [
  { id: 'mile', name: 'Mile', km: KM_PER_MILE },
  { id: '5k', name: '5K', km: 5 },
  { id: '10k', name: '10K', km: 10 },
  { id: 'half', name: 'Half marathon', km: 21.0975 },
  { id: 'marathon', name: 'Marathon', km: 42.195 },
];

/**
 * "1:02:03" is h:mm:ss, "25:00" is mm:ss, and a bare "45" is minutes. The
 * leading field may run past 59 ("75:00"); the ones after it may not.
 */
export function parseDuration(text: string, label: string): number {
  const typed = text.trim();
  if (typed === '') throw new Error(`Enter ${label}, such as 25:00 or 1:45:30.`);
  const fields = typed.split(':');
  const last = fields.length - 1;
  const valid = fields.length <= 3
    && fields.every((f, i) => (i === last ? /^(\d+\.?\d*|\.\d+)$/ : /^\d+$/).test(f));
  if (!valid) throw new Error(`"${typed}" is not a time. Write ${label} as 25:00 or 1:45:30.`);
  const values = fields.map(Number);
  if (values.slice(1).some((v) => v >= 60)) {
    throw new Error(`Minutes and seconds in ${label} run from 0 to 59.`);
  }
  const seconds = fields.length === 1
    ? values[0]! * 60
    : values.reduce((total, v) => total * 60 + v, 0);
  if (seconds <= 0) throw new Error(`${label} must be more than zero.`);
  return seconds;
}

/** h:mm:ss, or m:ss under an hour, to the nearest second. */
export function formatDuration(seconds: number): string {
  const total = Math.round(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}

export interface PaceInput {
  distanceKm?: number;
  timeS?: number;
  paceSPerKm?: number;
}

export interface PaceResult {
  distanceKm: number;
  timeS: number;
  paceSPerKm: number;
  paceSPerMile: number;
  speedKmh: number;
}

/** With all three given, distance and time win and the pace is worked out from them. */
export function solvePace(input: PaceInput): PaceResult {
  const given = (['distanceKm', 'timeS', 'paceSPerKm'] as const).filter((k) => input[k] !== undefined);
  if (given.length < 2) throw new Error('Give two of distance, time and pace to work out the third.');
  for (const k of given) {
    if (!(input[k]! > 0)) throw new Error('Distance, time and pace must each be more than zero.');
  }
  const { distanceKm, timeS, paceSPerKm } = input;
  let d: number;
  let t: number;
  let pace: number;
  if (distanceKm !== undefined && timeS !== undefined) [d, t, pace] = [distanceKm, timeS, timeS / distanceKm];
  else if (distanceKm !== undefined) [d, t, pace] = [distanceKm, distanceKm * paceSPerKm!, paceSPerKm!];
  else [d, t, pace] = [timeS! / paceSPerKm!, timeS!, paceSPerKm!];
  return {
    distanceKm: d,
    timeS: t,
    paceSPerKm: pace,
    paceSPerMile: pace * KM_PER_MILE,
    speedKmh: (d * 3600) / t,
  };
}
