/**
 * Semantic versions (semver.org 2.0.0) and npm's range syntax.
 *
 * Written here rather than pulled from the semver package: the parts a page
 * needs are small, and the error messages have to name what is wrong for a
 * person, which the package's "Invalid Version" does not. The range rules
 * follow npm's node-semver, including its two less obvious behaviours: upper
 * bounds written as "<2.0.0-0" so no 2.0.0 pre-release sneaks in, and
 * pre-releases matching only a comparator on the same major.minor.patch.
 */

export type Identifier = string | number;

export interface Version {
  major: number;
  minor: number;
  patch: number;
  prerelease: Identifier[];
  build: string[];
}

const NUM = /^(0|[1-9]\d*)$/;
const IDENT_CHARS = /^[0-9A-Za-z-]+$/;

function badChar(s: string): string {
  const m = s.match(/[^0-9A-Za-z-]/);
  return m ? m[0] : s;
}

function readNumber(part: string, name: string): number {
  if (part === '') throw new Error(`The ${name} number is empty.`);
  if (!/^\d+$/.test(part)) throw new Error(`"${part}" is not a number, so it cannot be the ${name} version.`);
  if (part.length > 1 && part.startsWith('0')) throw new Error(`The ${name} number "${part}" has a leading zero, which semver does not allow.`);
  const n = Number(part);
  if (!Number.isSafeInteger(n)) throw new Error(`The ${name} number ${part} is too large.`);
  return n;
}

function readIdentifiers(s: string, what: 'pre-release' | 'build'): string[] {
  const parts = s.split('.');
  for (const p of parts) {
    if (p === '') throw new Error(`The ${what} part has an empty piece: dots must have letters or digits between them.`);
    if (!IDENT_CHARS.test(p)) throw new Error(`"${badChar(p)}" is not allowed in the ${what} part. Use letters, digits and hyphens.`);
    if (what === 'pre-release' && /^\d+$/.test(p) && !NUM.test(p)) {
      throw new Error(`The pre-release number "${p}" has a leading zero, which semver does not allow.`);
    }
  }
  return parts;
}

export function parseVersion(input: string): Version {
  let s = input.trim();
  if (s === '') throw new Error('Type a version, like 1.4.2.');
  s = s.replace(/^[=v]+/, '');
  let build: string[] = [];
  const plus = s.indexOf('+');
  if (plus >= 0) {
    build = readIdentifiers(s.slice(plus + 1), 'build');
    s = s.slice(0, plus);
  }
  let prerelease: Identifier[] = [];
  const dash = s.indexOf('-');
  if (dash >= 0) {
    prerelease = readIdentifiers(s.slice(dash + 1), 'pre-release').map((p) => (NUM.test(p) ? Number(p) : p));
    s = s.slice(0, dash);
  }
  const core = s.split('.');
  if (core.length !== 3) {
    throw new Error(`"${input.trim()}" needs exactly three numbers, major.minor.patch, like 1.4.2.`);
  }
  return {
    major: readNumber(core[0]!, 'major'),
    minor: readNumber(core[1]!, 'minor'),
    patch: readNumber(core[2]!, 'patch'),
    prerelease,
    build,
  };
}

export function formatVersion(v: Version, withBuild = false): string {
  let s = `${v.major}.${v.minor}.${v.patch}`;
  if (v.prerelease.length) s += `-${v.prerelease.join('.')}`;
  if (withBuild && v.build.length) s += `+${v.build.join('.')}`;
  return s;
}

const sign = (n: number): -1 | 0 | 1 => (n < 0 ? -1 : n > 0 ? 1 : 0);

function compareIdentifiers(a: Identifier, b: Identifier): -1 | 0 | 1 {
  const an = typeof a === 'number';
  const bn = typeof b === 'number';
  if (an && bn) return sign(a - b);
  // Numbers sort before words.
  if (an) return -1;
  if (bn) return 1;
  return a < b ? -1 : a > b ? 1 : 0;
}

/** -1, 0 or 1. Build metadata is ignored, as the spec says. */
export function compareVersions(a: Version, b: Version): -1 | 0 | 1 {
  const main = sign(a.major - b.major) || sign(a.minor - b.minor) || sign(a.patch - b.patch);
  if (main) return main;
  if (!a.prerelease.length && !b.prerelease.length) return 0;
  // A pre-release comes before its release.
  if (!a.prerelease.length) return 1;
  if (!b.prerelease.length) return -1;
  for (let i = 0; ; i++) {
    const x = a.prerelease[i];
    const y = b.prerelease[i];
    if (x === undefined && y === undefined) return 0;
    if (x === undefined) return -1;
    if (y === undefined) return 1;
    const c = compareIdentifiers(x, y);
    if (c) return c;
  }
}

export type BumpKind = 'major' | 'minor' | 'patch' | 'premajor' | 'preminor' | 'prepatch' | 'prerelease';

/** The next version, by the rules of `npm version <kind> --preid <id>`. */
export function bump(version: string, kind: BumpKind, preid = ''): string {
  const v = parseVersion(version);
  v.build = [];
  const id = preid.trim();
  if (id) readIdentifiers(id, 'pre-release');

  const pre = () => {
    if (v.prerelease.length === 0) v.prerelease = [0];
    else {
      let i = v.prerelease.length - 1;
      for (; i >= 0; i--) {
        const p = v.prerelease[i];
        if (typeof p === 'number') {
          v.prerelease[i] = p + 1;
          break;
        }
      }
      if (i < 0) v.prerelease.push(0);
    }
    if (id) {
      const named: Identifier[] = [id, 0];
      if (compareIdentifiers(v.prerelease[0]!, id) === 0) {
        if (typeof v.prerelease[1] !== 'number') v.prerelease = named;
      } else v.prerelease = named;
    }
  };

  switch (kind) {
    case 'major':
      if (!(v.minor === 0 && v.patch === 0 && v.prerelease.length)) v.major++;
      v.minor = 0;
      v.patch = 0;
      v.prerelease = [];
      break;
    case 'minor':
      if (!(v.patch === 0 && v.prerelease.length)) v.minor++;
      v.patch = 0;
      v.prerelease = [];
      break;
    case 'patch':
      if (!v.prerelease.length) v.patch++;
      v.prerelease = [];
      break;
    case 'premajor':
      v.major++;
      v.minor = 0;
      v.patch = 0;
      v.prerelease = [];
      pre();
      break;
    case 'preminor':
      v.minor++;
      v.patch = 0;
      v.prerelease = [];
      pre();
      break;
    case 'prepatch':
      v.patch++;
      v.prerelease = [];
      pre();
      break;
    case 'prerelease':
      if (!v.prerelease.length) v.patch++;
      pre();
      break;
  }
  return formatVersion(v);
}

// ---- ranges ----

type Part = number | 'x';

interface Partial {
  M: Part;
  m: Part;
  p: Part;
  pre: string;
}

const X = /^[xX*]$/;

function readPartial(text: string, token: string): Partial {
  const s = text.replace(/^[=v]+/, '');
  const m = s.match(/^(0|[1-9]\d*|[xX*])(?:\.(0|[1-9]\d*|[xX*])(?:\.(0|[1-9]\d*|[xX*])(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?)?)?$/);
  if (!m) throw new Error(`"${token}" is not a version or range npm understands.`);
  const part = (g: string | undefined): Part => (g === undefined || X.test(g) ? 'x' : Number(g));
  let M = part(m[1]);
  let mi = part(m[2]);
  let p = part(m[3]);
  // Once a part is a wildcard, everything after it is too.
  if (M === 'x') mi = 'x';
  if (mi === 'x') p = 'x';
  const pre = m[4] ?? '';
  if (pre) readIdentifiers(pre, 'pre-release');
  return { M, m: mi, p, pre };
}

const n = (x: Part) => x as number;

function caret(t: Partial): string {
  const { M, m, p, pre } = t;
  if (M === 'x') return '';
  if (m === 'x') return `>=${M}.0.0 <${n(M) + 1}.0.0-0`;
  if (p === 'x') return M === 0 ? `>=${M}.${m}.0 <${M}.${n(m) + 1}.0-0` : `>=${M}.${m}.0 <${n(M) + 1}.0.0-0`;
  const from = `>=${M}.${m}.${p}${pre ? `-${pre}` : ''}`;
  if (M === 0) return m === 0 ? `${from} <${M}.${m}.${n(p) + 1}-0` : `${from} <${M}.${n(m) + 1}.0-0`;
  return `${from} <${n(M) + 1}.0.0-0`;
}

function tilde(t: Partial): string {
  const { M, m, p, pre } = t;
  if (M === 'x') return '';
  if (m === 'x') return `>=${M}.0.0 <${n(M) + 1}.0.0-0`;
  if (p === 'x') return `>=${M}.${m}.0 <${M}.${n(m) + 1}.0-0`;
  return `>=${M}.${m}.${p}${pre ? `-${pre}` : ''} <${M}.${n(m) + 1}.0-0`;
}

function primitive(op: string, t: Partial): string {
  let { M, m, p } = t;
  const anyX = p === 'x';
  if (op === '=' ) op = '';
  if (!anyX) return `${op}${M}.${m}.${p}${t.pre ? `-${t.pre}` : ''}`;
  if (M === 'x') return op === '>' || op === '<' ? '<0.0.0-0' : '';
  if (op) {
    const xm = m === 'x';
    if (xm) m = 0;
    p = 0;
    let pr = '';
    if (op === '>') {
      op = '>=';
      if (xm) {
        M = n(M) + 1;
        m = 0;
      } else m = n(m) + 1;
    } else if (op === '<=') {
      op = '<';
      if (xm) M = n(M) + 1;
      else m = n(m) + 1;
    }
    if (op === '<') pr = '-0';
    return `${op}${M}.${m}.${p}${pr}`;
  }
  if (m === 'x') return `>=${M}.0.0 <${n(M) + 1}.0.0-0`;
  return `>=${M}.${m}.0 <${M}.${n(m) + 1}.0-0`;
}

function hyphen(a: string, b: string): string {
  const f = readPartial(a, a);
  const t = readPartial(b, b);
  let from = '';
  if (f.M !== 'x') {
    if (f.m === 'x') from = `>=${f.M}.0.0`;
    else if (f.p === 'x') from = `>=${f.M}.${f.m}.0`;
    else from = `>=${f.M}.${f.m}.${f.p}${f.pre ? `-${f.pre}` : ''}`;
  }
  let to = '';
  if (t.M !== 'x') {
    if (t.m === 'x') to = `<${n(t.M) + 1}.0.0-0`;
    else if (t.p === 'x') to = `<${t.M}.${n(t.m) + 1}.0-0`;
    else to = `<=${t.M}.${t.m}.${t.p}${t.pre ? `-${t.pre}` : ''}`;
  }
  return [from, to].filter(Boolean).join(' ');
}

function desugarSet(set: string): string {
  const s = set.trim();
  const h = s.match(/^(\S+)\s+-\s+(\S+)$/);
  if (h) return hyphen(h[1]!, h[2]!) || '>=0.0.0';
  const tokens = s.replace(/(<=|>=|<|>|=|\^|~>?)\s+/g, '$1').split(/\s+/).filter(Boolean);
  const out: string[] = [];
  for (const token of tokens) {
    const m = token.match(/^(<=|>=|<|>|=|\^|~>?)?(.*)$/)!;
    const op = m[1] ?? '';
    const t = readPartial(m[2]!, token);
    const r = op === '^' ? caret(t) : op.startsWith('~') ? tilde(t) : primitive(op, t);
    if (r) out.push(r);
  }
  return out.length ? out.join(' ') : '>=0.0.0';
}

/** The range spelled as plain comparators, as npm reads it: "^1.2.3" is ">=1.2.3 <2.0.0-0". */
export function desugarRange(range: string): string {
  return range.split('||').map(desugarSet).join(' || ');
}

interface Comparator {
  op: '' | '<' | '<=' | '>' | '>=';
  v: Version;
}

function comparators(set: string): Comparator[] {
  return set
    .split(' ')
    .filter(Boolean)
    .map((tok) => {
      const m = tok.match(/^(<=|>=|<|>)?(.*)$/)!;
      return { op: (m[1] ?? '') as Comparator['op'], v: parseVersion(m[2]!) };
    });
}

function test(c: Comparator, v: Version): boolean {
  const r = compareVersions(v, c.v);
  switch (c.op) {
    case '':
      return r === 0;
    case '<':
      return r < 0;
    case '<=':
      return r <= 0;
    case '>':
      return r > 0;
    case '>=':
      return r >= 0;
  }
}

/**
 * Whether `version` is in `range`, by npm's rules. `includePrerelease` drops
 * the same-tuple rule for pre-releases, like npm's --include-prerelease.
 */
export function satisfies(version: string, range: string, options: { includePrerelease?: boolean } = {}): boolean {
  const v = parseVersion(version);
  return desugarRange(range)
    .split(' || ')
    .some((set) => {
      const cs = comparators(set);
      if (!cs.every((c) => test(c, v))) return false;
      if (!v.prerelease.length || options.includePrerelease) return true;
      // npm opts a pre-release into a range only where the range names a
      // pre-release of the very same major.minor.patch.
      return cs.some(
        (c) => c.v.prerelease.length > 0 && c.v.major === v.major && c.v.minor === v.minor && c.v.patch === v.patch,
      );
    });
}
