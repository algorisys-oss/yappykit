import { describe, expect, it } from 'vitest';
import { parseSchema } from '../generate/mock-json';
import { parseCsv } from './csv';
import { mockCsv } from './mock';

const zeros = (n: number) => new Uint8Array(n);

describe('mockCsv', () => {
  it('writes a header from the schema and one row per record', () => {
    const fields = parseSchema('id: id\nname: fullName\nactive: bool\nscore: float(0, 1, 2)');
    expect(mockCsv(fields, 2, { delimiter: ',' }, zeros)).toBe('id,name,active,score\r\n1,Ada Adams,false,0\r\n2,Ada Adams,false,0');
  });

  it('quotes a value that holds the delimiter', () => {
    const fields = parseSchema('city: pick(Paris; France)');
    const text = mockCsv(fields, 1, { delimiter: ';' }, zeros);
    expect(parseCsv(text, ';').rows).toEqual([['city'], ['Paris; France']]);
    expect(text).toBe('city\r\n"Paris; France"');
  });

  it('draws from crypto by default and gives the asked-for count', () => {
    const fields = parseSchema('id: uuid');
    expect(mockCsv(fields, 50, { delimiter: ',' }).split('\r\n')).toHaveLength(51);
  });
});
