// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { formatRows, inspectBytes, parseNeedle, parseOffset, findBytes, searchBlob, offsetDigits } from './hexview';

describe('formatRows', () => {
  it('lays bytes out 16 to a row with their offset, hex and printable ASCII', () => {
    const bytes = new TextEncoder().encode('Hello, hex!\n\x00\x7f\xffABCDEFG');
    const rows = formatRows(bytes, 0x100, 8);
    expect(rows).toEqual([
      { offset: 0x100, label: '00000100', hex: ['48', '65', '6c', '6c', '6f', '2c', '20', '68', '65', '78', '21', '0a', '00', '7f', 'c3', 'bf'], ascii: 'Hello, hex!.....' },
      { offset: 0x110, label: '00000110', hex: ['41', '42', '43', '44', '45', '46', '47'], ascii: 'ABCDEFG' },
    ]);
  });

  it('widens the offset column for files past 4 GB', () => {
    expect(offsetDigits(100)).toBe(8);
    expect(offsetDigits(2 ** 33)).toBe(10); // 0x200000000 is 9 digits, kept even
  });
});

describe('inspectBytes', () => {
  const b = new Uint8Array([0xfe, 0xff, 0xff, 0xff, 0x00, 0x00, 0x80, 0x3f]);

  it('reads little-endian integers of every width', () => {
    const v = inspectBytes(b, true);
    expect(v.int8).toBe(-2);
    expect(v.uint8).toBe(254);
    expect(v.int16).toBe(-2);
    expect(v.uint16).toBe(65534);
    expect(v.int32).toBe(-2);
    expect(v.uint32).toBe(4294967294);
    expect(v.int64).toBe('4575657225703391230');
    expect(v.uint64).toBe('4575657225703391230');
    expect(v.binary).toBe('11111110');
  });

  it('reads big-endian, and floats', () => {
    const f = new Uint8Array([0x3f, 0x80, 0x00, 0x00, 0, 0, 0, 0]);
    expect(inspectBytes(f, false).float32).toBe(1);
    const d = new Uint8Array([0x40, 0x09, 0x21, 0xfb, 0x54, 0x44, 0x2d, 0x18]);
    expect(inspectBytes(d, false).float64).toBe(Math.PI);
    expect(inspectBytes(new Uint8Array([0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff]), false).int64).toBe('-1');
  });

  it('leaves out what runs past the end of the file', () => {
    const v = inspectBytes(new Uint8Array([1, 2, 3]), true);
    expect(v.uint16).toBe(513);
    expect(v.uint32).toBeNull();
    expect(v.float64).toBeNull();
  });
});

describe('parseNeedle', () => {
  it('reads hex in any common punctuation', () => {
    expect([...parseNeedle('89 50 4E 47', 'hex')]).toEqual([0x89, 0x50, 0x4e, 0x47]);
    expect([...parseNeedle('0x89,0x50', 'hex')]).toEqual([0x89, 0x50]);
  });
  it('reads text as UTF-8', () => {
    expect([...parseNeedle('é', 'text')]).toEqual([0xc3, 0xa9]);
  });
  it('refuses half a byte or an empty search', () => {
    expect(() => parseNeedle('895', 'hex')).toThrow(/two hex digits/);
    expect(() => parseNeedle('zz', 'hex')).toThrow(/not a hex digit/);
    expect(() => parseNeedle('', 'text')).toThrow(/Type something/);
  });
});

describe('parseOffset', () => {
  it('reads decimal, 0x hex and bare hex with letters in it', () => {
    expect(parseOffset('4096')).toBe(4096);
    expect(parseOffset('0x1000')).toBe(4096);
    expect(parseOffset('1f')).toBe(31);
    expect(parseOffset(' 0X1F ')).toBe(31);
  });
  it('refuses anything else', () => {
    expect(parseOffset('-1')).toBeNull();
    expect(parseOffset('12g')).toBeNull();
    expect(parseOffset('')).toBeNull();
  });
});

describe('findBytes', () => {
  it('finds a sequence at or after a position', () => {
    const hay = new Uint8Array([1, 2, 3, 1, 2, 3]);
    expect(findBytes(hay, new Uint8Array([2, 3]), 0)).toBe(1);
    expect(findBytes(hay, new Uint8Array([2, 3]), 2)).toBe(4);
    expect(findBytes(hay, new Uint8Array([9]), 0)).toBe(-1);
  });
});

describe('searchBlob', () => {
  const bytes = new Uint8Array(10_000);
  bytes.set([0xde, 0xad, 0xbe, 0xef], 4094); // straddles the 4096-byte chunk boundary
  bytes.set([0xde, 0xad, 0xbe, 0xef], 9000);
  const blob = new Blob([bytes]);
  const needle = new Uint8Array([0xde, 0xad, 0xbe, 0xef]);

  it('finds a match that straddles two chunks', async () => {
    expect(await searchBlob(blob, needle, 0, { chunkSize: 4096 })).toEqual({ offset: 4094, wrapped: false });
  });

  it('finds the next match after the current one', async () => {
    expect(await searchBlob(blob, needle, 4095, { chunkSize: 4096 })).toEqual({ offset: 9000, wrapped: false });
  });

  it('wraps round to the start', async () => {
    expect(await searchBlob(blob, needle, 9001, { chunkSize: 4096 })).toEqual({ offset: 4094, wrapped: true });
  });

  it('says when there is no match anywhere', async () => {
    expect(await searchBlob(blob, new Uint8Array([1, 2, 3]), 0, { chunkSize: 4096 })).toBeNull();
  });

  it('reports progress as a fraction of the file', async () => {
    const seen: number[] = [];
    await searchBlob(blob, new Uint8Array([7, 7]), 0, { chunkSize: 4096, onProgress: (f) => seen.push(f) });
    expect(seen.at(-1)).toBe(1);
  });
});
