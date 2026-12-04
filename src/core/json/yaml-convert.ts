/**
 * YAML to JSON and back, on the yaml package the YAML Formatter already ships.
 *
 * The two formats disagree in a few places that silently change data, and
 * this module is mostly about those:
 *
 *   - YAML 1.1 (PyYAML, older Kubernetes tooling) reads yes, no, on and off as
 *     booleans; YAML 1.2 reads them as text. Reading defaults to 1.2, the
 *     current spec, with 1.1 one switch away. Writing quotes every string a 1.1
 *     reader would misread, so the YAML means the same to both.
 *   - A YAML integer can be longer than a JavaScript number holds exactly.
 *     Those are read as BigInt and written into the JSON digit for digit.
 *   - .inf and .nan have no JSON form at all; they become null, with a warning.
 */
import { Document, parseAllDocuments } from 'yaml';
import { FormatError } from '../format/format-error';
import { JsonNumber, JsonObject, parseJson, type JsonValue } from './parse';

/**
 * The most text either direction takes on the main thread. Measured in Node,
 * 500 KB of YAML parses in about 0.35 seconds and 1 MB in up to 0.9, so
 * 500 KB keeps the worst case well under a second on a slower machine too.
 */
export const MAX_YAML_CHARS = 500_000;

function checkSize(text: string): void {
  if (text.length > MAX_YAML_CHARS) {
    const kb = Math.round(text.length / 1000).toLocaleString('en');
    throw new FormatError(`That is ${kb} KB of text. This tool takes up to 500 KB at a time: split the file and run it in parts.`);
  }
}

export interface YamlToJsonOptions {
  /** Spaces per level; 0 writes the JSON on one line. */
  indent?: 0 | 2 | 4;
  /** Read yes, no, on, off, y and n as booleans, as YAML 1.1 parsers do. */
  yaml11?: boolean;
}

export interface YamlToJsonResult {
  json: string;
  documents: number;
  warnings: string[];
}

// A string JSON.stringify cannot produce from real data (it escapes U+0000),
// marking where an exact big integer goes back in.
const BIG = '\u0000bigint:';

export function yamlToJson(text: string, options: YamlToJsonOptions = {}): YamlToJsonResult {
  checkSize(text);
  const docs = parseAllDocuments(text, { version: options.yaml11 ? '1.1' : '1.2', intAsBigInt: true, merge: true });
  const list = Array.isArray(docs) ? docs : [];
  for (const doc of list) {
    const err = doc.errors[0];
    if (err) {
      const message = err.message.split(/ at line \d+, column \d+/)[0]!.split('\n')[0]!;
      throw new FormatError(message, err.linePos?.[0].line ?? null, err.linePos?.[0].col ?? null);
    }
  }
  const values = list.filter((d) => d.contents !== null).map((d) => d.toJS() as unknown);
  if (values.length === 0) throw new FormatError('There is no YAML data here, only comments or blank lines.');

  let nonFinite = 0;
  const replacer = (_key: string, v: unknown) => {
    if (typeof v === 'bigint') return Number.isSafeInteger(Number(v)) ? Number(v) : BIG + v.toString();
    if (typeof v === 'number' && !Number.isFinite(v)) {
      nonFinite++;
      return null;
    }
    return v;
  };
  const data = values.length === 1 ? values[0] : values;
  const json = JSON.stringify(data, replacer, options.indent === 0 ? undefined : (options.indent ?? 2)).replace(
    /"\\u0000bigint:(-?\d+)"/g,
    '$1',
  );

  const warnings: string[] = [];
  if (values.length > 1) {
    warnings.push(`There are ${values.length} YAML documents, so the JSON is an array with one item per document.`);
  }
  if (nonFinite) {
    warnings.push(
      `${nonFinite} ${nonFinite === 1 ? 'value' : 'values'} (.inf, -.inf or .nan) ${nonFinite === 1 ? 'has' : 'have'} no JSON form and ${nonFinite === 1 ? 'was' : 'were'} written as null.`,
    );
  }
  return { json, documents: values.length, warnings };
}

/**
 * The parsed JSON as values the yaml package writes without loss: objects as
 * Maps, which keep key order (a plain object moves "10" ahead of "b"), and
 * integers past 2^53 as BigInt, written digit for digit. A decimal with more
 * digits than a double holds has no exact form; it is rounded and listed.
 */
function toYamlData(v: JsonValue, rounded: string[]): unknown {
  if (v instanceof JsonNumber) {
    if (v.exact) return v.value;
    if (/^-?\d+$/.test(v.raw)) return BigInt(v.raw);
    rounded.push(v.raw);
    return v.value;
  }
  if (Array.isArray(v)) return v.map((item) => toYamlData(item, rounded));
  if (v instanceof JsonObject) return new Map(v.entries.map(([k, item]) => [k, toYamlData(item, rounded)]));
  return v;
}

export function jsonToYaml(text: string, options: { indent?: 2 | 4 } = {}): { yaml: string; warnings: string[] } {
  checkSize(text);
  const rounded: string[] = [];
  const data = toYamlData(parseJson(text), rounded);
  const warnings: string[] = [];
  if (rounded.length) {
    const n = rounded.length;
    warnings.push(
      `${n} ${n === 1 ? 'number has' : 'numbers have'} more digits than a JavaScript number holds and ${n === 1 ? 'was' : 'were'} rounded: ${rounded.slice(0, 3).join(', ')}${n > 3 ? ' and more' : ''}.`,
    );
  }
  // Built under 1.2, where a Map is a plain mapping (the 1.1 schema would
  // write it as !!omap), then written under 1.1, which only changes which
  // strings get quotes: quoting "yes" or "2024-01-01" is harmless to a 1.2
  // reader and essential to a 1.1 one.
  const doc = new Document(data, { version: '1.2' });
  doc.setSchema('1.1');
  return { yaml: doc.toString({ indent: options.indent ?? 2, lineWidth: 0 }), warnings };
}
