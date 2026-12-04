import { describe, it, expect } from 'vitest';
import { ASCII_TABLE, CONTROL_NAMES } from './ascii';

describe('the ASCII table', () => {
  it('has all 128 codes, in order', () => {
    expect(ASCII_TABLE).toHaveLength(128);
    ASCII_TABLE.forEach((e, i) => expect(e.id).toBe(String(i)));
  });

  it('gives 65 as A in every base', () => {
    const a = ASCII_TABLE[65]!;
    expect(a.code).toBe('A');
    const v = Object.fromEntries(a.details!.map((d) => [d.label, d.value]));
    expect(v).toEqual({ Dec: '65', Hex: '0x41', Oct: '0o101', Bin: '0b01000001' });
  });

  it('computes every base from the number', () => {
    for (const [i, e] of ASCII_TABLE.entries()) {
      const v = Object.fromEntries(e.details!.map((d) => [d.label, d.value]));
      expect(parseInt(v.Hex!.slice(2), 16)).toBe(i);
      expect(parseInt(v.Oct!.slice(2), 8)).toBe(i);
      expect(parseInt(v.Bin!.slice(2), 2)).toBe(i);
      expect(v.Bin).toHaveLength(10);
    }
  });

  it('names the control characters', () => {
    expect(CONTROL_NAMES).toHaveLength(32);
    expect(ASCII_TABLE[0]!.code).toBe('NUL');
    expect(ASCII_TABLE[9]!.code).toBe('HT');
    expect(ASCII_TABLE[10]!.code).toBe('LF');
    expect(ASCII_TABLE[13]!.code).toBe('CR');
    expect(ASCII_TABLE[27]!.code).toBe('ESC');
    expect(ASCII_TABLE[31]!.code).toBe('US');
    expect(ASCII_TABLE[127]!.code).toBe('DEL');
    expect(ASCII_TABLE[32]!.title).toBe('Space');
  });

  it('copies the character itself for printable codes', () => {
    expect(ASCII_TABLE[65]!.copy).toBe('A');
    expect(ASCII_TABLE[126]!.copy).toBe('~');
  });
});

describe('the space character', () => {
  it('is shown by name but copies a real space', () => {
    expect(ASCII_TABLE[32]!.code).toBe('SP');
    expect(ASCII_TABLE[32]!.copy).toBe(' ');
  });
});
