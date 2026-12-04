/**
 * One fuel economy in all four units people quote, from litres per 100 km
 * (the unit running-cost.ts turns everything into). The mpg figures are the
 * inverse of litresPer100km there, so a car's 30 mpg (US) shows back as 30.
 */

const KM_PER_MILE = 1.609344;
const US_GALLON = 3.785411784;
const UK_GALLON = 4.54609;

export interface Economy {
  l100km: number;
  kml: number;
  mpgUs: number;
  mpgUk: number;
}

export function economyFromL100(l100km: number): Economy {
  if (!(l100km > 0)) throw new Error('Fuel economy must be above zero.');
  return {
    l100km,
    kml: 100 / l100km,
    mpgUs: (100 * US_GALLON) / (l100km * KM_PER_MILE),
    mpgUk: (100 * UK_GALLON) / (l100km * KM_PER_MILE),
  };
}
