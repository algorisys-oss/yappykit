/**
 * The unit plumbing around ./pace for the Pace Calculator: distances and paces
 * typed in miles, and what a pace means over the standard race distances.
 */
import { KM_PER_MILE, RACES, type Race } from './pace';

export type DistanceUnit = 'km' | 'mi';

export function toKm(distance: number, unit: DistanceUnit): number {
  return unit === 'mi' ? distance * KM_PER_MILE : distance;
}

/** A pace typed as time per mile, as time per kilometre. */
export function toPerKm(seconds: number, per: DistanceUnit): number {
  return per === 'mi' ? seconds / KM_PER_MILE : seconds;
}

/** Finish time for each race at this pace held the whole way. Not a prediction: pace slows over longer races. */
export function racesAtPace(paceSPerKm: number): { race: Race; timeS: number }[] {
  if (!(paceSPerKm > 0)) throw new Error('Pace must be more than zero.');
  return RACES.map((race) => ({ race, timeS: race.km * paceSPerKm }));
}
