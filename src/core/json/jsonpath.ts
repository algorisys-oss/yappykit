/**
 * JSONPath queries over a parsed document (see ./parse), so matched numbers keep
 * the text they were written with.
 *
 * The grammar is the common core of RFC 9535 and Goessner's original article:
 * names (.a, ['a']), indexes and unions ([0,2], [-1]), slices ([1:3], [::2]),
 * wildcards, recursive descent (..) and filters (?(@.price < 10), with
 * && || ! and parentheses). Filter functions such as length() are refused by
 * name rather than misread. Comparisons follow RFC 9535: only like with like,
 * so 8.95 == "8.95" is false and "x" < 1 is false, never an error.
 */
import { FormatError } from '../format/format-error';
import { JsonNumber, JsonObject, type JsonValue } from './parse';
import type { PathPart } from './path';

export class JsonPathError extends FormatError {
  override name = 'JsonPathError';
}

export interface JsonPathMatch {
  value: JsonValue;
  path: PathPart[];
}

type Selector =
  | { k: 'name'; name: string }
  | { k: 'index'; i: number }
  | { k: 'slice'; start: number | null; end: number | null; step: number | null }
  | { k: 'wild' }
  | { k: 'filter'; expr: Expr };

interface Segment {
  descendant: boolean;
  selectors: Selector[];
}

interface Query {
  root: '$' | '@';
  segments: Segment[];
}

type Literal = string | number | boolean | null;
type Operand = { k: 'query'; q: Query } | { k: 'literal'; v: Literal };
type CompareOp = '==' | '!=' | '<' | '<=' | '>' | '>=';
type Expr =
  | { k: 'or' | 'and'; a: Expr; b: Expr }
  | { k: 'not'; e: Expr }
  | { k: 'test'; q: Query }
  | { k: 'cmp'; op: CompareOp; a: Operand; b: Operand };

const NAME_START = /[A-Za-z_$\u0080-￿]/;
const NAME_CHAR = /[\w$\u0080-￿-]/;

class Parser {
  pos = 0;
  constructor(readonly src: string) {}

  fail(message: string, at = this.pos): never {
    throw new JsonPathError(`${message} (position ${at + 1}).`);
  }

  peek(n = 0): string {
    return this.src[this.pos + n] ?? '';
  }

  ws(): void {
    while (/\s/.test(this.peek())) this.pos++;
  }

  eat(s: string): boolean {
    if (this.src.startsWith(s, this.pos)) {
      this.pos += s.length;
      return true;
    }
    return false;
  }

  query(): Query {
    if (this.peek() !== '$') this.fail('A JSONPath expression must start with $, the whole document, as in $.store.book');
    this.pos++;
    const q: Query = { root: '$', segments: this.segments() };
    this.ws();
    if (this.pos < this.src.length) this.fail(`Unexpected "${this.peek()}"`);
    return q;
  }

  /** Segments until the next character cannot start one: the end of a query, or of a path inside a filter. */
  segments(): Segment[] {
    const out: Segment[] = [];
    for (;;) {
      if (this.eat('..')) {
        if (this.peek() === '[') out.push({ descendant: true, selectors: this.bracket() });
        else out.push({ descendant: true, selectors: [this.dotted()] });
      } else if (this.peek() === '.') {
        this.pos++;
        out.push({ descendant: false, selectors: [this.dotted()] });
      } else if (this.peek() === '[') {
        out.push({ descendant: false, selectors: this.bracket() });
      } else return out;
    }
  }

  /** What follows a dot: * or a name. */
  dotted(): Selector {
    if (this.eat('*')) return { k: 'wild' };
    const start = this.pos;
    if (!NAME_START.test(this.peek())) this.fail('Expected a name or * after the dot');
    while (NAME_CHAR.test(this.peek())) this.pos++;
    return { k: 'name', name: this.src.slice(start, this.pos) };
  }

  bracket(): Selector[] {
    const open = this.pos;
    this.pos++;
    const out: Selector[] = [];
    for (;;) {
      this.ws();
      if (this.pos >= this.src.length) this.fail('This [ is never closed with ]', open);
      out.push(this.selector());
      this.ws();
      if (this.pos >= this.src.length) this.fail('This [ is never closed with ]', open);
      if (this.eat(']')) return out;
      if (!this.eat(',')) this.fail(`Expected , or ] but found "${this.peek()}"`);
    }
  }

  selector(): Selector {
    const c = this.peek();
    if (c === '*') {
      this.pos++;
      return { k: 'wild' };
    }
    if (c === "'" || c === '"') return { k: 'name', name: this.string() };
    if (c === '?') {
      this.pos++;
      this.ws();
      return { k: 'filter', expr: this.or() };
    }
    if (c === ':' || c === '-' || /\d/.test(c)) {
      const start = this.int();
      this.ws();
      if (this.peek() !== ':') {
        if (start === null) this.fail('Expected a number');
        return { k: 'index', i: start };
      }
      this.pos++;
      this.ws();
      const end = this.int();
      this.ws();
      let step: number | null = null;
      if (this.eat(':')) {
        this.ws();
        step = this.int();
      }
      return { k: 'slice', start, end, step };
    }
    return this.fail(`Unexpected "${c}" inside [ ]`);
  }

  int(): number | null {
    const m = /^-?\d+/.exec(this.src.slice(this.pos));
    if (!m) return null;
    this.pos += m[0].length;
    return Number(m[0]);
  }

  string(): string {
    const quote = this.peek();
    const open = this.pos;
    this.pos++;
    let out = '';
    for (;;) {
      if (this.pos >= this.src.length) this.fail(`This ${quote} is never closed`, open);
      const c = this.src[this.pos++]!;
      if (c === quote) return out;
      if (c !== '\\') {
        out += c;
        continue;
      }
      const e = this.src[this.pos++] ?? '';
      if (e === 'u') {
        const hex = this.src.slice(this.pos, this.pos + 4);
        if (!/^[0-9a-fA-F]{4}$/.test(hex)) this.fail('Expected four hex digits after \\u');
        out += String.fromCharCode(parseInt(hex, 16));
        this.pos += 4;
      } else out += ({ n: '\n', t: '\t', r: '\r', b: '\b', f: '\f' } as Record<string, string>)[e] ?? e;
    }
  }

  or(): Expr {
    let a = this.and();
    for (;;) {
      this.ws();
      if (!this.eat('||')) return a;
      a = { k: 'or', a, b: this.and() };
    }
  }

  and(): Expr {
    let a = this.unary();
    for (;;) {
      this.ws();
      if (!this.eat('&&')) return a;
      a = { k: 'and', a, b: this.unary() };
    }
  }

  unary(): Expr {
    this.ws();
    if (this.peek() === '!' && this.peek(1) !== '=') {
      this.pos++;
      return { k: 'not', e: this.unary() };
    }
    if (this.peek() === '(') {
      const open = this.pos;
      this.pos++;
      const e = this.or();
      this.ws();
      if (!this.eat(')')) this.fail(`Expected ) to close the ( at position ${open + 1}, but found "${this.peek() || 'the end'}"`);
      return e;
    }
    const at = this.pos;
    const a = this.operand();
    this.ws();
    const op = (['==', '!=', '<=', '>=', '<', '>'] as const).find((o) => this.src.startsWith(o, this.pos));
    if (!op) {
      if (a.k !== 'query') this.fail('A filter needs a comparison, or a path such as @.isbn to test that it exists', at);
      return { k: 'test', q: a.q };
    }
    this.pos += op.length;
    this.ws();
    return { k: 'cmp', op, a, b: this.operand() };
  }

  operand(): Operand {
    const c = this.peek();
    if (c === '@' || c === '$') {
      this.pos++;
      return { k: 'query', q: { root: c, segments: this.segments() } };
    }
    if (c === "'" || c === '"') return { k: 'literal', v: this.string() };
    const num = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/.exec(this.src.slice(this.pos));
    if (num) {
      this.pos += num[0].length;
      return { k: 'literal', v: Number(num[0]) };
    }
    const word = /^[A-Za-z_]\w*/.exec(this.src.slice(this.pos));
    if (word) {
      const after = this.src.slice(this.pos + word[0].length).trimStart();
      if (after.startsWith('(')) this.fail(`Filter functions such as ${word[0]}() are not supported`);
      if (word[0] === 'true' || word[0] === 'false' || word[0] === 'null') {
        this.pos += word[0].length;
        return { k: 'literal', v: word[0] === 'null' ? null : word[0] === 'true' };
      }
    }
    return this.fail(`Expected a path, a number or a quoted string but found "${c || 'the end'}"`);
  }
}

const children = (v: JsonValue): [PathPart, JsonValue][] =>
  Array.isArray(v) ? v.map((x, i) => [i, x]) : v instanceof JsonObject ? v.entries.map(([k, x]) => [k, x]) : [];

function descendants(m: JsonPathMatch, out: JsonPathMatch[]): void {
  out.push(m);
  for (const [k, v] of children(m.value)) descendants({ value: v, path: [...m.path, k] }, out);
}

function slice(len: number, s: { start: number | null; end: number | null; step: number | null }): number[] {
  const step = s.step ?? 1;
  if (step === 0) return [];
  const norm = (i: number) => (i < 0 ? len + i : i);
  const out: number[] = [];
  if (step > 0) {
    const lo = Math.min(Math.max(norm(s.start ?? 0), 0), len);
    const hi = Math.min(Math.max(norm(s.end ?? len), 0), len);
    for (let i = lo; i < hi; i += step) out.push(i);
  } else {
    const hi = Math.min(Math.max(norm(s.start ?? len - 1), -1), len - 1);
    const lo = Math.min(Math.max(s.end === null ? -1 : norm(s.end), -1), len - 1);
    for (let i = hi; i > lo; i += step) out.push(i);
  }
  return out;
}

function select(m: JsonPathMatch, sel: Selector, root: JsonValue, out: JsonPathMatch[]): void {
  const v = m.value;
  const at = (k: PathPart, x: JsonValue) => out.push({ value: x, path: [...m.path, k] });
  switch (sel.k) {
    case 'name': {
      if (!(v instanceof JsonObject)) return;
      const hit = v.entries.find(([k]) => k === sel.name);
      if (hit) at(hit[0], hit[1]);
      return;
    }
    case 'index': {
      if (!Array.isArray(v)) return;
      const i = sel.i < 0 ? v.length + sel.i : sel.i;
      if (i >= 0 && i < v.length) at(i, v[i]!);
      return;
    }
    case 'slice':
      if (Array.isArray(v)) for (const i of slice(v.length, sel)) at(i, v[i]!);
      return;
    case 'wild':
      for (const [k, x] of children(v)) at(k, x);
      return;
    case 'filter':
      for (const [k, x] of children(v)) if (test(sel.expr, x, root)) at(k, x);
  }
}

function run(q: Query, current: JsonValue, root: JsonValue): JsonPathMatch[] {
  let nodes: JsonPathMatch[] = [{ value: q.root === '$' ? root : current, path: [] }];
  for (const seg of q.segments) {
    let from = nodes;
    if (seg.descendant) {
      from = [];
      for (const n of nodes) descendants(n, from);
    }
    const next: JsonPathMatch[] = [];
    for (const n of from) for (const sel of seg.selectors) select(n, sel, root, next);
    nodes = next;
  }
  return nodes;
}

const NOTHING = Symbol('nothing');
type Comparable = JsonValue | number | typeof NOTHING;

function resolve(o: Operand, current: JsonValue, root: JsonValue): Comparable {
  if (o.k === 'literal') return o.v;
  const hits = run(o.q, current, root);
  return hits.length === 1 ? hits[0]!.value : NOTHING;
}

const num = (v: Comparable): number | null => (typeof v === 'number' ? v : v instanceof JsonNumber ? v.value : null);

function equal(a: Comparable, b: Comparable): boolean {
  const na = num(a);
  const nb = num(b);
  if (na !== null || nb !== null) return na !== null && nb !== null && na === nb;
  if (Array.isArray(a) || Array.isArray(b)) {
    return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => equal(x, b[i]!));
  }
  if (a instanceof JsonObject || b instanceof JsonObject) {
    if (!(a instanceof JsonObject && b instanceof JsonObject) || a.entries.length !== b.entries.length) return false;
    return a.entries.every(([k, x]) => {
      const other = b.entries.find(([kb]) => kb === k);
      return other !== undefined && equal(x, other[1]);
    });
  }
  return a === b;
}

function less(a: Comparable, b: Comparable): boolean {
  const na = num(a);
  const nb = num(b);
  if (na !== null && nb !== null) return na < nb;
  return typeof a === 'string' && typeof b === 'string' && a < b;
}

function compare(op: CompareOp, a: Comparable, b: Comparable): boolean {
  switch (op) {
    case '==':
      return equal(a, b);
    case '!=':
      return !equal(a, b);
    case '<':
      return less(a, b);
    case '>':
      return less(b, a);
    case '<=':
      return less(a, b) || equal(a, b);
    case '>=':
      return less(b, a) || equal(a, b);
  }
}

function test(e: Expr, current: JsonValue, root: JsonValue): boolean {
  switch (e.k) {
    case 'or':
      return test(e.a, current, root) || test(e.b, current, root);
    case 'and':
      return test(e.a, current, root) && test(e.b, current, root);
    case 'not':
      return !test(e.e, current, root);
    case 'test':
      return run(e.q, current, root).length > 0;
    case 'cmp':
      return compare(e.op, resolve(e.a, current, root), resolve(e.b, current, root));
  }
}

/** Every value the expression selects, in document order, each with its path from the root. Throws JsonPathError on an expression it cannot read. */
export function queryJsonPath(root: JsonValue, expression: string): JsonPathMatch[] {
  const q = new Parser(expression.trim()).query();
  return run(q, root, root);
}
