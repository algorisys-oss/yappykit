import { describe, it, expect } from 'vitest';
import { readNameRecords, NAME } from './names';
import { nameTable } from './fixtures';

describe('readNameRecords', () => {
  it('reads every name id, preferring the English Windows record', () => {
    const names = readNameRecords(
      nameTable([
        { nameId: 1, value: 'Mac Family', platform: 1 },
        { nameId: 1, value: 'Fixture Sans' },
        { nameId: 5, value: 'Version 2.001' },
        { nameId: 13, value: 'SIL Open Font License 1.1' },
        { nameId: 1, value: 'Famille', language: 0x40c },
      ]),
    );
    expect(names.get(NAME.family)).toBe('Fixture Sans');
    expect(names.get(NAME.version)).toBe('Version 2.001');
    expect(names.get(NAME.license)).toBe('SIL Open Font License 1.1');
  });

  it('skips empty and out-of-bounds records rather than failing', () => {
    const table = nameTable([{ nameId: 1, value: 'A' }]);
    // Point the only record past the end of the table.
    table[6 + 10] = 0xff;
    expect(readNameRecords(table).size).toBe(0);
    expect(readNameRecords(new Uint8Array(2)).size).toBe(0);
  });
});
