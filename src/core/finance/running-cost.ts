/**
 * What a trip costs in fuel, and what a device costs to run.
 *
 * Fuel economy comes in units that point in opposite directions (litres per
 * 100 km goes down as a car gets thriftier, km per litre and MPG go up), and
 * US and UK gallons differ by about a fifth. Everything is turned into litres
 * per 100 km first, then into litres used, then priced.
 */

export type EconomyUnit = 'l100km' | 'kml' | 'mpg-us' | 'mpg-uk';
export type PriceUnit = 'litre' | 'gallon-us' | 'gallon-uk';

const KM_PER_MILE = 1.609344;
const LITRES: Record<PriceUnit, number> = { litre: 1, 'gallon-us': 3.785411784, 'gallon-uk': 4.54609 };

export function litresPer100km(value: number, unit: EconomyUnit): number {
  if (!(value > 0)) throw new Error('Fuel economy must be above zero.');
  switch (unit) {
    case 'l100km':
      return value;
    case 'kml':
      return 100 / value;
    case 'mpg-us':
      return (100 * LITRES['gallon-us']) / (value * KM_PER_MILE);
    case 'mpg-uk':
      return (100 * LITRES['gallon-uk']) / (value * KM_PER_MILE);
  }
}

export interface FuelInput {
  distance: number;
  distanceUnit: 'km' | 'mi';
  economy: number;
  economyUnit: EconomyUnit;
  price: number;
  priceUnit: PriceUnit;
  people: number;
}

export interface FuelResult {
  km: number;
  litres: number;
  /** Fuel used, in the unit the price is quoted in. */
  fuelInPriceUnit: number;
  cost: number;
  perPerson: number;
  costPer100km: number;
}

export function fuelCost(input: FuelInput): FuelResult {
  if (!(input.people >= 1)) throw new Error('Split between at least one person.');
  const km = input.distanceUnit === 'mi' ? input.distance * KM_PER_MILE : input.distance;
  const per100 = litresPer100km(input.economy, input.economyUnit);
  const litres = (km * per100) / 100;
  const fuelInPriceUnit = litres / LITRES[input.priceUnit];
  const cost = fuelInPriceUnit * input.price;
  return {
    km,
    litres,
    fuelInPriceUnit,
    cost,
    perPerson: cost / input.people,
    costPer100km: (per100 / LITRES[input.priceUnit]) * input.price,
  };
}

export interface PowerInput {
  watts: number;
  hoursPerDay: number;
  pricePerKwh: number;
}

export interface PowerResult {
  kwhPerDay: number;
  perHour: number;
  perDay: number;
  perMonth: number;
  perYear: number;
  kwhPerYear: number;
}

/** A month is a twelfth of a 365-day year, so twelve months add up to the year. */
export function electricityCost(input: PowerInput): PowerResult {
  if (input.hoursPerDay > 24) throw new Error('A day has only 24 hours.');
  const kw = input.watts / 1000;
  const kwhPerDay = kw * input.hoursPerDay;
  const perDay = kwhPerDay * input.pricePerKwh;
  return {
    kwhPerDay,
    perHour: kw * input.pricePerKwh,
    perDay,
    perMonth: (perDay * 365) / 12,
    perYear: perDay * 365,
    kwhPerYear: kwhPerDay * 365,
  };
}
