/**
 * Fake records as CSV, from the same schema and the same crypto-backed draws
 * as the Mock JSON Generator (core/generate/mock-json), so a schema written
 * for one works in the other.
 *
 * CRLF between rows, because RFC 4180 and Excel expect it.
 */
import { mockRecords, type MockField } from '../generate/mock-json';
import { cryptoBytes, type RandomBytes } from '../generate/random';
import { writeCsv, type Delimiter } from './csv';

export function mockCsv(fields: MockField[], count: number, o: { delimiter: Delimiter }, bytes: RandomBytes = cryptoBytes): string {
  const records = mockRecords(fields, count, bytes);
  const rows = [fields.map((f) => f.name), ...records.map((r) => fields.map((f) => String(r[f.name])))];
  return writeCsv(rows, { delimiter: o.delimiter, eol: '\r\n' });
}
