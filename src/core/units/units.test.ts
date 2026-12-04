import { describe, it, expect } from 'vitest';
import { QUANTITIES, convert, convertAll, formatConverted, quantityById } from './units';

describe('unit conversion', () => {
  it('uses the exact definitions', () => {
    expect(convert(1, 'length', 'in', 'cm')).toBeCloseTo(2.54, 12);
    expect(convert(1, 'length', 'mi', 'km')).toBeCloseTo(1.609344, 12);
    expect(convert(1, 'mass', 'lb', 'kg')).toBeCloseTo(0.45359237, 12);
    expect(convert(1, 'mass', 'st', 'lb')).toBeCloseTo(14, 12);
    expect(convert(1, 'volume', 'gal-us', 'l')).toBeCloseTo(3.785411784, 12);
    expect(convert(1, 'volume', 'gal-uk', 'l')).toBeCloseTo(4.54609, 12);
    expect(convert(1, 'area', 'acre', 'm2')).toBeCloseTo(4046.8564224, 8);
    expect(convert(1, 'area', 'ha', 'm2')).toBe(10_000);
    expect(convert(100, 'speed', 'kmh', 'mph')).toBeCloseTo(62.137119, 5);
    expect(convert(1, 'speed', 'kn', 'kmh')).toBeCloseTo(1.852, 12);
  });

  it('converts temperature with offsets, not factors', () => {
    expect(convert(100, 'temperature', 'c', 'f')).toBeCloseTo(212, 10);
    expect(convert(-40, 'temperature', 'c', 'f')).toBeCloseTo(-40, 10);
    expect(convert(0, 'temperature', 'c', 'k')).toBeCloseTo(273.15, 10);
    expect(convert(98.6, 'temperature', 'f', 'c')).toBeCloseTo(37, 10);
    expect(convert(0, 'temperature', 'k', 'r')).toBeCloseTo(0, 10);
    expect(convert(32, 'temperature', 'f', 'r')).toBeCloseTo(491.67, 10);
  });

  it('keeps SI and binary data sizes apart', () => {
    expect(convert(1, 'data', 'kb', 'byte')).toBe(1000);
    expect(convert(1, 'data', 'kib', 'byte')).toBe(1024);
    expect(convert(1, 'data', 'byte', 'bit')).toBe(8);
    // A "1 TB" drive is about 931 GiB, which is what Windows calls 931 GB.
    expect(convert(1, 'data', 'tb', 'gib')).toBeCloseTo(931.3226, 4);
  });

  it('converts time', () => {
    expect(convert(1, 'time', 'day', 's')).toBe(86_400);
    expect(convert(1, 'time', 'week', 'h')).toBe(168);
  });

  it('lists every unit of a quantity, and refuses an unknown one', () => {
    const all = convertAll(1, 'length', 'm');
    expect(all.find((r) => r.unit.id === 'ft')!.value).toBeCloseTo(3.28084, 5);
    expect(all).toHaveLength(quantityById('length').units.length);
    expect(() => convert(1, 'length', 'zz', 'm')).toThrow(/zz/);
    expect(() => quantityById('nope' as never)).toThrow();
  });

  it('refuses temperatures below absolute zero', () => {
    expect(() => convert(-300, 'temperature', 'c', 'k')).toThrow(/absolute zero/);
  });

  it('gives every unit a unique id within its quantity', () => {
    for (const q of QUANTITIES) expect(new Set(q.units.map((u) => u.id)).size).toBe(q.units.length);
  });
});

describe('showing a converted value', () => {
  it('rounds away floating-point noise and groups thousands', () => {
    expect(formatConverted(0.1 + 0.2)).toBe('0.3');
    expect(formatConverted(1609.344)).toBe('1,609.344');
    expect(formatConverted(3.280839895013123)).toBe('3.280839895');
  });

  it('switches to scientific notation only at the extremes', () => {
    expect(formatConverted(0)).toBe('0');
    expect(formatConverted(1e-9)).toBe('1e-9');
    expect(formatConverted(1.5e18)).toBe('1.5e+18');
  });
});
