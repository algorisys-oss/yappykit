import { describe, it, expect } from 'vitest';
import { uuidV4, createUuidV7, formatUuid, uuidV7Time } from './uuid';
import type { RandomBytes } from './random';

const fixed = (hex: string): RandomBytes => () => Uint8Array.from(hex.match(/../g)!.map((h) => parseInt(h, 16)));

describe('UUID version 4', () => {
  it('reproduces the RFC 9562 example from its random bits', () => {
    // Appendix A.3: 919108f7-52d1-4320-9bac-f847db4148a8. The version nibble
    // and the two variant bits overwrite whatever the source gave there.
    expect(uuidV4(fixed('919108f752d1f3201bacf847db4148a8'))).toBe('919108f7-52d1-4320-9bac-f847db4148a8');
  });

  it('always carries version 4 and the RFC variant', () => {
    for (let i = 0; i < 200; i++) {
      expect(uuidV4()).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    }
  });
});

describe('UUID version 7', () => {
  it('reproduces the RFC 9562 example from its time and random bits', () => {
    // Appendix A.6: 017f22e2-79b0-7cc3-98c4-dc0c0c07398f at 0x017F22E279B0 ms.
    const next = createUuidV7(() => 0x017f22e279b0, fixed('00000000000c0cc318c4dc0c0c07398f'.slice(12)));
    expect(next()).toBe('017f22e2-79b0-7cc3-98c4-dc0c0c07398f');
  });

  it('puts the creation time in the first 48 bits, readable back', () => {
    const at = Date.UTC(2026, 11, 4, 9, 30);
    const next = createUuidV7(() => at);
    expect(uuidV7Time(next())).toBe(at);
  });

  it('sorts in creation order even when many are made in the same millisecond', () => {
    const next = createUuidV7(() => 1_700_000_000_000);
    const ids = Array.from({ length: 2000 }, () => next());
    expect([...ids].sort()).toEqual(ids);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('never goes backwards when the clock does', () => {
    let t = 1_700_000_000_500;
    const next = createUuidV7(() => t);
    const a = next();
    t -= 400;
    const b = next();
    expect(b > a).toBe(true);
  });

  it('carries version 7 and the RFC variant', () => {
    const next = createUuidV7();
    for (let i = 0; i < 100; i++) {
      expect(next()).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    }
  });
});

describe('formatUuid', () => {
  const id = '919108f7-52d1-4320-9bac-f847db4148a8';
  it('writes the shapes people paste into code', () => {
    expect(formatUuid(id, { uppercase: true })).toBe('919108F7-52D1-4320-9BAC-F847DB4148A8');
    expect(formatUuid(id, { hyphens: false })).toBe('919108f752d143209bacf847db4148a8');
    expect(formatUuid(id, { braces: true })).toBe('{919108f7-52d1-4320-9bac-f847db4148a8}');
  });
});
