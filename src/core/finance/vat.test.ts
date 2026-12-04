import { describe, it, expect } from 'vitest';
import { addVat, removeVat } from './vat';

describe('adding VAT to a net price', () => {
  it('adds the rate on top of the net price', () => {
    expect(addVat(100, 20)).toMatchObject({ net: 100, vat: 20, gross: 120 });
  });
  it('rounds the VAT to the cent, half away from zero, and builds the gross from it', () => {
    // 19.99 x 7.5% is 1.49925, so the VAT is 1.50 and the gross 21.49.
    expect(addVat(19.99, 7.5)).toMatchObject({ net: 19.99, vat: 1.5, gross: 21.49 });
    // 0.15 x 10% is 0.015 exactly on paper, but 0.0149999... in binary floating point.
    expect(addVat(0.15, 10)).toMatchObject({ vat: 0.02, gross: 0.17 });
  });
  it('rounds to whole units for a currency without cents', () => {
    expect(addVat(999, 10, 0)).toMatchObject({ vat: 100, gross: 1099 });
  });
  it('adds nothing at a zero rate', () => {
    expect(addVat(50, 0)).toMatchObject({ net: 50, vat: 0, gross: 50 });
  });
});

describe('removing VAT from a gross price', () => {
  it('divides by 1 + rate, so 120 at 20% is 100 net, not 96', () => {
    expect(removeVat(120, 20)).toMatchObject({ net: 100, vat: 20, gross: 120 });
  });
  it('rounds the net price and leaves the VAT as the difference, so the parts add up', () => {
    // 100 / 1.2 is 83.333...
    expect(removeVat(100, 20)).toMatchObject({ net: 83.33, vat: 16.67, gross: 100 });
    // 10 / 1.19 is 8.4033...
    expect(removeVat(10, 19)).toMatchObject({ net: 8.4, vat: 1.6, gross: 10 });
  });
  it('rounds to whole units for a currency without cents', () => {
    expect(removeVat(1000, 10, 0)).toMatchObject({ net: 909, vat: 91 });
  });
  it('says what share of the gross price is VAT: one sixth at 20%', () => {
    expect(removeVat(120, 20).shareOfGross).toBeCloseTo(1 / 6, 12);
    expect(addVat(100, 20).shareOfGross).toBeCloseTo(1 / 6, 12);
  });
});

describe('rates', () => {
  it('refuses a negative rate or one over 100%', () => {
    expect(() => addVat(10, -1)).toThrow(/between 0 and 100/);
    expect(() => removeVat(10, 101)).toThrow(/between 0 and 100/);
  });
});
