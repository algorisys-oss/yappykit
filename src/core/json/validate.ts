import { JsonError, JsonNumber, JsonObject, parseJson, type JsonValue } from './parse';
import { formatPath, type PathPart } from './path';

export interface JsonSummary {
  root: 'object' | 'array' | 'string' | 'number' | 'boolean' | 'null';
  /** Keys of a top-level object or items of a top-level array; 0 for a single value. */
  size: number;
  /** Every value in the document, containers included. */
  values: number;
  /** Levels of nesting: 0 for a single value, 1 for a flat object or array. */
  depth: number;
  /** Paths of keys written twice in the same object. Parsers disagree on which copy wins; most keep the last. */
  duplicates: string[];
  /** Numbers JavaScript (and so most browsers and Node.js services) would read as a different value. */
  inexact: { path: string; raw: string }[];
}

export type Validation =
  | { ok: true; summary: JsonSummary }
  /** excerpt: the line with the error, cut to about 80 characters around it; caret: the error's index in it. */
  | { ok: false; error: JsonError; excerpt: string; caret: number };

const WINDOW = 40;

function kind(v: JsonValue): JsonSummary['root'] {
  if (v === null) return 'null';
  if (Array.isArray(v)) return 'array';
  if (v instanceof JsonObject) return 'object';
  if (v instanceof JsonNumber) return 'number';
  return typeof v === 'string' ? 'string' : 'boolean';
}

function summarise(root: JsonValue): JsonSummary {
  const s: JsonSummary = {
    root: kind(root),
    size: Array.isArray(root) ? root.length : root instanceof JsonObject ? root.entries.length : 0,
    values: 0,
    depth: 0,
    duplicates: [],
    inexact: [],
  };
  const path: PathPart[] = [];
  const walk = (v: JsonValue, level: number): void => {
    s.values++;
    if (level > s.depth) s.depth = level;
    if (v instanceof JsonNumber) {
      if (!v.exact) s.inexact.push({ path: formatPath(path), raw: v.raw });
    } else if (Array.isArray(v)) {
      v.forEach((item, i) => {
        path.push(i);
        walk(item, level + 1);
        path.pop();
      });
    } else if (v instanceof JsonObject) {
      const seen = new Set<string>();
      for (const [k, item] of v.entries) {
        path.push(k);
        if (seen.has(k)) s.duplicates.push(formatPath(path));
        seen.add(k);
        walk(item, level + 1);
        path.pop();
      }
    }
  };
  walk(root, 0);
  return s;
}

export function validateJson(text: string): Validation {
  try {
    return { ok: true, summary: summarise(parseJson(text)) };
  } catch (e) {
    if (!(e instanceof JsonError)) throw e;
    if (e.offset === null) return { ok: false, error: e, excerpt: '', caret: 0 };
    const lineStart = text.lastIndexOf('\n', e.offset - 1) + 1;
    let lineEnd = text.indexOf('\n', lineStart);
    if (lineEnd === -1) lineEnd = text.length;
    const line = text.slice(lineStart, lineEnd).replace(/\r$/, '');
    const at = e.offset - lineStart;
    const from = Math.max(0, at - WINDOW);
    const to = Math.min(line.length, at + WINDOW);
    const head = from > 0 ? '…' : '';
    return {
      ok: false,
      error: e,
      excerpt: head + line.slice(from, to) + (to < line.length ? '…' : ''),
      caret: head.length + at - from,
    };
  }
}
