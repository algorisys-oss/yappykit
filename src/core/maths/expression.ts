/**
 * The scientific calculator's arithmetic: a tokenizer and a recursive-descent
 * parser that evaluates as it goes. Nothing here reaches eval or Function, so
 * whatever is typed can only ever be arithmetic.
 *
 * Grammar, loosest first:
 *   sum      = product (("+" | "-") product)*
 *   product  = unary (("*" | "/" | "mod") unary | implicit unary)*
 *   unary    = ("+" | "-") unary | power
 *   power    = postfix ("^" unary)?          right to left: 2^3^2 = 2^9
 *   postfix  = primary ("!" | "%")*           % means percent: 15% = 0.15
 *   primary  = number | constant | name "(" sum ")" | "(" sum ")"
 *
 * Unary minus binds looser than ^, so -2^2 is -4, as on paper and in most
 * calculators. Implicit multiplication (2pi, 3(4), (1+2)(3)) has the same
 * precedence as *, so 1/2pi is (1/2)×pi.
 */

export type AngleUnit = 'deg' | 'rad';

export class ExpressionError extends Error {
  /** 1-based character position, or null when the problem has no one place. */
  constructor(message: string, readonly position: number | null = null) {
    super(message);
    this.name = 'ExpressionError';
  }
}

type Token =
  | { kind: 'num'; value: number; text: string; pos: number }
  | { kind: 'name'; text: string; pos: number }
  | { kind: 'op'; text: string; pos: number }
  | { kind: 'end'; text: ''; pos: number };

const SYMBOLS: Record<string, string> = { '×': '*', '÷': '/', '−': '-', '·': '*' };
const NUMBER = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i;

function tokenize(input: string): Token[] {
  const out: Token[] = [];
  let i = 0;
  while (i < input.length) {
    const ch = input[i]!;
    const pos = i + 1;
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    const num = NUMBER.exec(input.slice(i));
    if (num) {
      out.push({ kind: 'num', value: Number(num[0]), text: num[0], pos });
      i += num[0].length;
      continue;
    }
    const name = /^[a-z][a-z0-9]*/i.exec(input.slice(i));
    if (name) {
      out.push({ kind: 'name', text: name[0].toLowerCase(), pos });
      i += name[0].length;
      continue;
    }
    const op = SYMBOLS[ch] ?? ch;
    if ('+-*/^()!%'.includes(op)) {
      out.push({ kind: 'op', text: op, pos });
      i++;
      continue;
    }
    throw new ExpressionError(`Unexpected "${ch}" at position ${pos}.`, pos);
  }
  out.push({ kind: 'end', text: '', pos: input.length + 1 });
  return out;
}

const CONSTANTS: Record<string, number> = { pi: Math.PI, e: Math.E };

const toRad = (x: number, angle: AngleUnit) => (angle === 'deg' ? (x * Math.PI) / 180 : x);
const fromRad = (x: number, angle: AngleUnit) => (angle === 'deg' ? (x * 180) / Math.PI : x);

/** sin, cos and tan of a whole multiple of 90 degrees, exactly; floating point would give 1.2e-16. */
function onAxis(fn: 'sin' | 'cos' | 'tan', degrees: number): number | null {
  if (degrees % 90 !== 0) return null;
  const k = (((degrees / 90) % 4) + 4) % 4;
  if (fn === 'sin') return [0, 1, 0, -1][k]!;
  if (fn === 'cos') return [1, 0, -1, 0][k]!;
  if (k % 2 === 1) throw new ExpressionError(`tan is undefined at ${degrees} degrees.`);
  return 0;
}

const FUNCTIONS: Record<string, (x: number, angle: AngleUnit) => number> = {
  sin: (x, a) => (a === 'deg' ? onAxis('sin', x) ?? Math.sin(toRad(x, a)) : Math.sin(x)),
  cos: (x, a) => (a === 'deg' ? onAxis('cos', x) ?? Math.cos(toRad(x, a)) : Math.cos(x)),
  tan: (x, a) => (a === 'deg' ? onAxis('tan', x) ?? Math.tan(toRad(x, a)) : Math.tan(x)),
  asin: (x, a) => fromRad(Math.asin(x), a),
  acos: (x, a) => fromRad(Math.acos(x), a),
  atan: (x, a) => fromRad(Math.atan(x), a),
  sqrt: Math.sqrt,
  cbrt: Math.cbrt,
  ln: Math.log,
  log: Math.log10,
  log2: Math.log2,
  abs: Math.abs,
  round: Math.round,
  floor: Math.floor,
  ceil: Math.ceil,
  exp: Math.exp,
};

export const FUNCTION_NAMES = Object.keys(FUNCTIONS);

const MAX_FACTORIAL = 170;

function factorial(n: number): number {
  if (!Number.isInteger(n) || n < 0) {
    throw new ExpressionError('Factorials (!) work on whole numbers 0 or more.');
  }
  if (n > MAX_FACTORIAL) throw new ExpressionError(`${n}! is too large for a calculator. Try the Factorial Calculator for exact big factorials.`);
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

function checkReal(x: number, what: string): number {
  if (Number.isNaN(x)) throw new ExpressionError(`${what} is not a real number.`);
  return x;
}

export function evaluate(input: string, options: { angle: AngleUnit } = { angle: 'rad' }): number {
  if (input.trim() === '') throw new ExpressionError('Type a calculation, such as 2 + 3 × 4.');
  const tokens = tokenize(input);
  let i = 0;
  const peek = () => tokens[i]!;
  const isOp = (t: Token, text: string) => t.kind === 'op' && t.text === text;

  function unexpected(t: Token): never {
    if (t.kind === 'end') throw new ExpressionError('The calculation ends too early. Something is missing after the last operator.');
    throw new ExpressionError(`Unexpected "${t.text}" at position ${t.pos}.`, t.pos);
  }

  function sum(): number {
    let left = product();
    for (;;) {
      const t = peek();
      if (isOp(t, '+')) {
        i++;
        left += product();
      } else if (isOp(t, '-')) {
        i++;
        left -= product();
      } else return left;
    }
  }

  function product(): number {
    let left = unary();
    for (;;) {
      const t = peek();
      if (isOp(t, '*')) {
        i++;
        left *= unary();
      } else if (isOp(t, '/') || (t.kind === 'name' && t.text === 'mod')) {
        i++;
        const right = unary();
        if (right === 0) throw new ExpressionError('Division by zero has no answer.');
        left = t.text === '/' ? left / right : left % right;
      } else if (t.kind === 'name' || isOp(t, '(')) {
        left *= unary();
      } else return left;
    }
  }

  function unary(): number {
    const t = peek();
    if (isOp(t, '-')) {
      i++;
      return -unary();
    }
    if (isOp(t, '+')) {
      i++;
      return unary();
    }
    return power();
  }

  function power(): number {
    const base = postfix();
    if (!isOp(peek(), '^')) return base;
    i++;
    const exponent = unary();
    return checkReal(base ** exponent, `${base} ^ ${exponent}`);
  }

  function postfix(): number {
    let v = primary();
    for (;;) {
      const t = peek();
      if (isOp(t, '!')) {
        i++;
        v = factorial(v);
      } else if (isOp(t, '%')) {
        i++;
        v /= 100;
      } else return v;
    }
  }

  function primary(): number {
    const t = peek();
    if (t.kind === 'num') {
      i++;
      return t.value;
    }
    if (isOp(t, '(')) {
      i++;
      const v = sum();
      if (!isOp(peek(), ')')) {
        if (peek().kind === 'end') throw new ExpressionError('Missing a closing bracket ")".');
        unexpected(peek());
      }
      i++;
      return v;
    }
    if (t.kind === 'name') {
      i++;
      const fn = FUNCTIONS[t.text];
      if (fn) {
        if (!isOp(peek(), '(')) throw new ExpressionError(`${t.text} needs brackets: ${t.text}(4), at position ${t.pos}.`, t.pos);
        const arg = primary();
        return checkReal(fn(arg, options.angle), `${t.text}(${formatResult(arg)})`);
      }
      const c = CONSTANTS[t.text];
      if (c !== undefined) return c;
      throw new ExpressionError(`Unknown name "${t.text}" at position ${t.pos}.`, t.pos);
    }
    return unexpected(t);
  }

  const value = sum();
  if (peek().kind !== 'end') unexpected(peek());
  if (Number.isNaN(value)) throw new ExpressionError('The answer is not a real number.');
  if (!Number.isFinite(value)) throw new ExpressionError('The answer is too large to show.');
  // -0 reads as a bug on screen.
  return value === 0 ? 0 : value;
}

/** 12 significant digits, which hides floating-point noise such as 0.1 + 0.2 = 0.30000000000000004. */
export function formatResult(x: number): string {
  if (x === 0) return '0';
  const abs = Math.abs(x);
  if (Number.isInteger(x) && abs < 1e15) return String(x);
  const tidy = Number(x.toPrecision(12));
  if (abs >= 1e15 || abs < 1e-6) return tidy.toExponential();
  return String(tidy);
}
