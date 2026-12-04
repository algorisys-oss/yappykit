import { describe, it, expect } from 'vitest';
import { findUnit, readAmount } from './amount';
import { QUANTITIES } from './units';

const ALL = QUANTITIES.map((q) => q.id);

describe('finding a typed unit', () => {
  it('knows symbols, names, plurals and common spellings', () => {
    expect(findUnit('ft', ['length'], 'length')).toEqual({ quantity: 'length', unit: 'ft' });
    expect(findUnit('feet', ['length'], 'length')?.unit).toBe('ft');
    expect(findUnit('Inches', ['length'], 'length')?.unit).toBe('in');
    expect(findUnit('meters', ['length'], 'length')?.unit).toBe('m');
    expect(findUnit('lbs', ['mass'], 'mass')?.unit).toBe('lb');
    expect(findUnit('liters', ['volume'], 'volume')?.unit).toBe('l');
    expect(findUnit('gallons', ['volume'], 'volume')?.unit).toBe('gal-us');
    expect(findUnit('sq ft', ['area'], 'area')?.unit).toBe('ft2');
    expect(findUnit('m²', ['area'], 'area')?.unit).toBe('m2');
    expect(findUnit('kph', ['speed'], 'speed')?.unit).toBe('kmh');
    expect(findUnit('°F', ['temperature'], 'temperature')?.unit).toBe('f');
    expect(findUnit('degrees c', ['temperature'], 'temperature')?.unit).toBe('c');
    expect(findUnit('gigabytes', ['data'], 'data')?.unit).toBe('gb');
    expect(findUnit('GiB', ['data'], 'data')?.unit).toBe('gib');
  });

  it('prefers an exact symbol over a unit id from another quantity', () => {
    // "ms" is the id of metres per second but the symbol of the millisecond.
    expect(findUnit('ms', ALL, 'length')).toEqual({ quantity: 'time', unit: 'ms' });
    expect(findUnit('m/s', ALL, 'length')).toEqual({ quantity: 'speed', unit: 'ms' });
  });

  it('breaks a tie in favour of the quantity already picked', () => {
    expect(findUnit('ms', ['speed'], 'speed')).toEqual({ quantity: 'speed', unit: 'ms' });
  });

  it('returns null for something it does not know', () => {
    expect(findUnit('furlongs', ALL, 'length')).toBeNull();
  });
});

describe('reading what the visitor typed', () => {
  const length = { quantities: ['length'] as const, prefer: 'length' as const, unit: 'm' };

  it('uses the chosen unit for a bare number', () => {
    expect(readAmount('5', length)).toEqual({ value: 5, quantity: 'length', unit: 'm', typedUnit: false, number: '5' });
  });

  it('reads a unit typed after the number, with or without a space', () => {
    expect(readAmount('6 ft', length)).toMatchObject({ value: 6, unit: 'ft', typedUnit: true, number: '6' });
    expect(readAmount('5.5km', length)).toMatchObject({ value: 5.5, unit: 'km', number: '5.5' });
  });

  it('accepts thousands separators and exponents', () => {
    expect(readAmount('1,500 m', length)?.value).toBe(1500);
    expect(readAmount('1 000', length)?.value).toBe(1000);
    expect(readAmount('2e3', length)?.value).toBe(2000);
  });

  it('returns null while the box is empty', () => {
    expect(readAmount('  ', length)).toBeNull();
  });

  it('refuses input that does not start with a number', () => {
    expect(() => readAmount('ft', length)).toThrow('Start with a number, such as 5 or 5 ft.');
    expect(() => readAmount('1.2.3', length)).toThrow(/not a number/);
  });

  it('names the right quantity when the unit belongs elsewhere', () => {
    expect(() => readAmount('5 kg', length)).toThrow('"kg" is a unit of weight, not length.');
    expect(() => readAmount('5 furlongs', length)).toThrow('"furlongs" is not a unit this page knows. Pick one from the list instead.');
  });

  it('refuses negative sizes but allows temperatures below zero', () => {
    expect(() => readAmount('-3', length)).toThrow('Length cannot be negative.');
    expect(readAmount('-40 c', { quantities: ['temperature'], prefer: 'temperature', unit: 'f' })?.value).toBe(-40);
  });

  it('finds the quantity from the unit when several are allowed', () => {
    expect(readAmount('70 kg', { quantities: ALL, prefer: 'length', unit: 'm' })).toMatchObject({ quantity: 'mass', unit: 'kg' });
  });
});
