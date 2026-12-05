/**
 * Every string in a font's `name` table, by name id.
 *
 * ./sfnt reads only the three names the coverage tools need. The font
 * inspector shows the rest (version, designer, licence), with the same choice
 * of record: the English Windows one where there is one, because that is what
 * an operating system's font dialog shows. The scoring is repeated here rather
 * than exported from ./sfnt so that module's surface stays what its tools use.
 */

export const NAME = {
  copyright: 0,
  family: 1,
  style: 2,
  uniqueId: 3,
  fullName: 4,
  version: 5,
  postscriptName: 6,
  trademark: 7,
  manufacturer: 8,
  designer: 9,
  description: 10,
  vendorUrl: 11,
  designerUrl: 12,
  license: 13,
  licenseUrl: 14,
  typoFamily: 16,
  typoStyle: 17,
  sampleText: 19,
} as const;

const UTF16BE = new TextDecoder('utf-16be');

export function readNameRecords(table: Uint8Array): Map<number, string> {
  const out = new Map<number, string>();
  if (table.length < 6) return out;
  const count = u16(table, 2);
  const storage = u16(table, 4);
  const best = new Map<number, number>();

  for (let i = 0; i < count; i++) {
    const at = 6 + i * 12;
    if (at + 12 > table.length) break;
    const platform = u16(table, at);
    const encoding = u16(table, at + 2);
    const language = u16(table, at + 4);
    const nameId = u16(table, at + 6);
    const length = u16(table, at + 8);
    const offset = storage + u16(table, at + 10);
    if (offset + length > table.length) continue;

    const score = scoreRecord(platform, encoding, language);
    if (score === 0 || (best.get(nameId) ?? 0) >= score) continue;
    const bytes = table.subarray(offset, offset + length);
    // MacRoman's lower half is ASCII, which is what these strings are in practice.
    const value = (platform === 1 ? String.fromCharCode(...bytes) : UTF16BE.decode(bytes)).replace(/\0/g, '').trim();
    if (!value) continue;
    best.set(nameId, score);
    out.set(nameId, value);
  }
  return out;
}

function scoreRecord(platform: number, encoding: number, language: number): number {
  if (platform === 3) {
    if (encoding === 1 || encoding === 10) return language === 0x409 ? 100 : 80;
    return 40;
  }
  if (platform === 0) return 60;
  if (platform === 1 && encoding === 0) return language === 0 ? 20 : 10;
  return 0;
}

function u16(b: Uint8Array, at: number): number {
  return ((b[at] ?? 0) << 8) | (b[at + 1] ?? 0);
}
