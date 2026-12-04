import { describe, it, expect } from 'vitest';
import { fuelCost, electricityCost, litresPer100km } from './running-cost';

describe('fuel economy units', () => {
  it('turns every economy unit into litres per 100 km', () => {
    expect(litresPer100km(6, 'l100km')).toBe(6);
    expect(litresPer100km(20, 'kml')).toBe(5);
    // 235.2146 / 30 mpg (US)
    expect(litresPer100km(30, 'mpg-us')).toBeCloseTo(7.8405, 3);
    // 282.481 / 40 mpg (UK)
    expect(litresPer100km(40, 'mpg-uk')).toBeCloseTo(7.0620, 3);
  });
});

describe('fuel cost', () => {
  it('prices a trip in kilometres and litres', () => {
    const r = fuelCost({ distance: 350, distanceUnit: 'km', economy: 6.5, economyUnit: 'l100km', price: 1.8, priceUnit: 'litre', people: 1 });
    expect(r.litres).toBeCloseTo(22.75, 10);
    expect(r.cost).toBeCloseTo(40.95, 10);
  });

  it('prices a trip in miles, MPG and price per US gallon, and splits it', () => {
    // 300 miles at 30 mpg is 10 gallons; at 3.50 a gallon that is 35.00
    const r = fuelCost({ distance: 300, distanceUnit: 'mi', economy: 30, economyUnit: 'mpg-us', price: 3.5, priceUnit: 'gallon-us', people: 2 });
    expect(r.cost).toBeCloseTo(35, 6);
    expect(r.perPerson).toBeCloseTo(17.5, 6);
  });

  it('refuses zero economy', () => {
    expect(() => fuelCost({ distance: 1, distanceUnit: 'km', economy: 0, economyUnit: 'kml', price: 1, priceUnit: 'litre', people: 1 })).toThrow();
  });
});

describe('electricity cost', () => {
  it('prices a device by watts, hours a day and price per kWh', () => {
    // 2,000 W for 3 h is 6 kWh a day; at 0.25 that is 1.50 a day
    const r = electricityCost({ watts: 2000, hoursPerDay: 3, pricePerKwh: 0.25 });
    expect(r.kwhPerDay).toBe(6);
    expect(r.perDay).toBeCloseTo(1.5, 10);
    expect(r.perMonth).toBeCloseTo(1.5 * 365 / 12, 10);
    expect(r.perYear).toBeCloseTo(547.5, 10);
  });

  it('refuses more than 24 hours a day', () => {
    expect(() => electricityCost({ watts: 10, hoursPerDay: 25, pricePerKwh: 1 })).toThrow(/24/);
  });
});
