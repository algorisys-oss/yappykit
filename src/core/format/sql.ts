/**
 * A small SQL formatter and minifier, written here rather than pulled in: the
 * well-known formatter package carries a grammar for every dialect, several
 * hundred kilobytes, and what people paste is almost always plain
 * SELECT / INSERT / UPDATE / DELETE. It works on tokens, so strings, quoted
 * names and comments are never changed, whatever dialect they come from.
 */

export type SqlTokenType = 'ws' | 'comment' | 'string' | 'quoted' | 'number' | 'word' | 'op' | 'punct';

export interface SqlToken {
  type: SqlTokenType;
  text: string;
}

const OPS = ['<=>', '::', '<=', '>=', '<>', '!=', '||', '->>', '->', '=>', '+', '-', '*', '/', '%', '=', '<', '>', '&', '|', '^', '~', '!'];

export function tokenizeSql(sql: string): SqlToken[] {
  const out: SqlToken[] = [];
  let i = 0;
  const push = (type: SqlTokenType, end: number) => {
    out.push({ type, text: sql.slice(i, end) });
    i = end;
  };
  const closing = (from: number, close: string, doubled: boolean) => {
    let j = from;
    while (j < sql.length) {
      if (sql[j] === '\\' && close === "'") j += 2;
      else if (sql[j] === close) {
        if (doubled && sql[j + 1] === close) j += 2;
        else return j + 1;
      } else j++;
    }
    return sql.length;
  };
  while (i < sql.length) {
    const c = sql[i]!;
    const two = sql.slice(i, i + 2);
    if (/\s/.test(c)) {
      let j = i;
      while (j < sql.length && /\s/.test(sql[j]!)) j++;
      push('ws', j);
    } else if (two === '--') {
      const nl = sql.indexOf('\n', i);
      push('comment', nl < 0 ? sql.length : nl);
    } else if (two === '/*') {
      const end = sql.indexOf('*/', i + 2);
      push('comment', end < 0 ? sql.length : end + 2);
    } else if (c === "'") push('string', closing(i + 1, "'", true));
    else if (c === '"') push('quoted', closing(i + 1, '"', true));
    else if (c === '`') push('quoted', closing(i + 1, '`', true));
    else if (c === '[') push('quoted', closing(i + 1, ']', false));
    else if (c === '$' && /^\$(\w*)\$/.test(sql.slice(i))) {
      const tag = sql.slice(i).match(/^\$(\w*)\$/)![0];
      const end = sql.indexOf(tag, i + tag.length);
      push('string', end < 0 ? sql.length : end + tag.length);
    } else if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(sql[i + 1] ?? ''))) {
      push('number', i + sql.slice(i).match(/^(\d*\.?\d+(e[+-]?\d+)?|0x[0-9a-f]+)/i)![0].length);
    } else if (/[\p{L}_@#$:?]/u.test(c) && !(c === ':' && sql[i + 1] === ':')) {
      push('word', i + sql.slice(i).match(/^[:@#?$]?[\p{L}\p{N}_$#@]*/u)![0].length || i + 1);
    } else if ('(),;.'.includes(c)) push('punct', i + 1);
    else {
      const op = OPS.find((o) => sql.startsWith(o, i)) ?? c;
      push('op', i + op.length);
    }
  }
  return out;
}

const FUNCTIONS = new Set(
  ('COUNT SUM AVG MIN MAX COALESCE NULLIF CAST CONVERT LOWER UPPER TRIM LTRIM RTRIM LENGTH SUBSTRING SUBSTR ' +
    'REPLACE CONCAT ROUND FLOOR CEIL CEILING ABS NOW DATE EXTRACT ROW_NUMBER RANK DENSE_RANK LAG LEAD ' +
    'FIRST_VALUE LAST_VALUE STRING_AGG GROUP_CONCAT ARRAY_AGG JSON_AGG IFNULL ISNULL NVL GREATEST LEAST').split(' '),
);
const KEYWORDS = new Set(
  ('SELECT DISTINCT FROM WHERE AND OR NOT IN IS NULL LIKE ILIKE BETWEEN EXISTS AS ON JOIN INNER LEFT RIGHT FULL ' +
    'OUTER CROSS NATURAL GROUP BY ORDER HAVING LIMIT OFFSET UNION ALL INTERSECT EXCEPT MINUS INSERT INTO VALUES ' +
    'UPDATE SET DELETE RETURNING WITH RECURSIVE CASE WHEN THEN ELSE END ASC DESC NULLS FIRST LAST OVER PARTITION ' +
    'WINDOW CREATE TABLE VIEW INDEX DROP ALTER ADD COLUMN PRIMARY KEY FOREIGN REFERENCES DEFAULT UNIQUE CHECK ' +
    'CONSTRAINT IF TRUE FALSE USING TOP FETCH NEXT ROWS ONLY CONFLICT DO NOTHING QUALIFY ANY SOME INTERVAL').split(' '),
);

const CLAUSES = new Set([
  'SELECT', 'FROM', 'WHERE', 'GROUP BY', 'ORDER BY', 'HAVING', 'LIMIT', 'OFFSET', 'VALUES', 'SET', 'UPDATE',
  'INSERT INTO', 'DELETE FROM', 'RETURNING', 'WITH', 'WINDOW', 'QUALIFY', 'ON CONFLICT',
]);
const SET_OPS = new Set(['UNION', 'UNION ALL', 'INTERSECT', 'EXCEPT', 'MINUS']);
const JOINS = new Set([
  'JOIN', 'INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'FULL JOIN', 'CROSS JOIN', 'NATURAL JOIN',
  'LEFT OUTER JOIN', 'RIGHT OUTER JOIN', 'FULL OUTER JOIN',
]);
const PHRASES = [
  ...[...JOINS].filter((j) => j.includes(' ')),
  'GROUP BY', 'ORDER BY', 'PARTITION BY', 'INSERT INTO', 'DELETE FROM', 'UNION ALL', 'ON CONFLICT',
].map((p) => p.split(' '));

export interface SqlFormatOptions {
  indent?: string;
  keywordCase?: 'upper' | 'lower' | 'preserve';
}

interface Word {
  type: SqlTokenType;
  text: string;
  /** Upper-cased keyword or phrase, or '' for anything that is not one. */
  kw: string;
  /** Whether the source had whitespace before it. */
  spaced: boolean;
}

function words(sql: string, opts: SqlFormatOptions): Word[] {
  const raw = tokenizeSql(sql);
  const list: Word[] = [];
  let spaced = false;
  for (const t of raw) {
    if (t.type === 'ws') {
      spaced = true;
      continue;
    }
    const up = t.text.toUpperCase();
    const kw = t.type === 'word' && (KEYWORDS.has(up) || FUNCTIONS.has(up)) ? up : '';
    list.push({ type: t.type, text: t.text, kw, spaced });
    spaced = false;
  }
  const cased = (w: Word) =>
    !w.kw || opts.keywordCase === 'preserve' ? w.text : opts.keywordCase === 'lower' ? w.text.toLowerCase() : w.kw;
  const out: Word[] = [];
  for (let k = 0; k < list.length; k++) {
    const phrase = PHRASES.find((p) => p.every((part, n) => list[k + n]?.kw === part));
    if (phrase) {
      const parts = list.slice(k, k + phrase.length);
      out.push({ type: 'word', text: parts.map(cased).join(' '), kw: phrase.join(' '), spaced: list[k]!.spaced });
      k += phrase.length - 1;
    } else out.push({ ...list[k]!, text: cased(list[k]!) });
  }
  return out;
}

export function formatSql(sql: string, opts: SqlFormatOptions = {}): string {
  const unit = opts.indent ?? '  ';
  const ws = words(sql, opts);
  const lines: { depth: number; text: string }[] = [];
  let line = { depth: 0, text: '' };
  const newline = (depth: number) => {
    if (line.text) lines.push(line);
    line = { depth, text: '' };
  };

  // One frame per open bracket: a subquery is laid out like a query, anything
  // else (a call, an IN list, a VALUES row) stays on one line.
  type Frame = { sub: boolean; base: number; openDepth: number; between: boolean; caseDepth: number[] };
  const stack: Frame[] = [{ sub: true, base: 0, openDepth: 0, between: false, caseDepth: [] }];
  const frame = () => stack[stack.length - 1]!;
  const inline = () => stack.some((f) => !f.sub);
  let prev: Word | undefined;

  const unary = (w: Word, before: Word | undefined) =>
    (w.text === '-' || w.text === '+') &&
    (!before || before.type === 'op' || before.text === '(' || before.text === ',' || (before.kw !== '' && !FUNCTIONS.has(before.kw)));
  let prevUnary = false;

  const emit = (w: Word) => {
    let space = line.text !== '';
    if ([',', ';', ')', '.', '::'].includes(w.text) || ['(', '.', '::'].includes(prev?.text ?? '') || prevUnary) space = false;
    if (w.text === '(' && prev && (prev.type === 'word' || prev.type === 'quoted') && (!prev.kw || FUNCTIONS.has(prev.kw))) {
      space = w.spaced;
    }
    if (w.text === '::') space = false;
    line.text += (space && line.text ? ' ' : '') + w.text;
    prevUnary = unary(w, prev);
    prev = w;
  };

  for (let k = 0; k < ws.length; k++) {
    const w = ws[k]!;
    const f = frame();
    const content = f.base + 1;
    const next = ws[k + 1];

    if (w.type === 'comment') {
      if (w.text.startsWith('--')) {
        emit(w);
        newline(line.depth);
        prev = undefined;
      } else emit(w);
      continue;
    }
    if (inline() && w.text !== ')' && w.text !== '(') {
      emit(w);
      continue;
    }
    if (CLAUSES.has(w.kw) && !inline()) {
      newline(f.base);
      emit(w);
      if (w.kw === 'SELECT' && (next?.kw === 'DISTINCT' || next?.kw === 'ALL')) emit(ws[++k]!);
      newline(content);
      prev = undefined;
      continue;
    }
    if (SET_OPS.has(w.kw)) {
      newline(f.base);
      emit(w);
      newline(f.base);
      prev = undefined;
      continue;
    }
    if (JOINS.has(w.kw)) {
      newline(content);
      emit(w);
      continue;
    }
    if (w.kw === 'BETWEEN') f.between = true;
    if ((w.kw === 'AND' || w.kw === 'OR') && f.caseDepth.length === 0) {
      if (w.kw === 'AND' && f.between) f.between = false;
      else {
        newline(content);
        emit(w);
        continue;
      }
    }
    if (w.kw === 'CASE') {
      emit(w);
      f.caseDepth.push(line.depth);
      continue;
    }
    if ((w.kw === 'WHEN' || w.kw === 'ELSE') && f.caseDepth.length) {
      newline(f.caseDepth[f.caseDepth.length - 1]! + 1);
      emit(w);
      continue;
    }
    if (w.kw === 'END' && f.caseDepth.length) {
      newline(f.caseDepth.pop()!);
      emit(w);
      continue;
    }
    if (w.text === '(') {
      const sub = next?.kw === 'SELECT' || next?.kw === 'WITH';
      emit(w);
      stack.push({ sub: sub && !inline(), base: line.depth + 1, openDepth: line.depth, between: false, caseDepth: [] });
      if (sub && frame().sub) newline(frame().base);
      continue;
    }
    if (w.text === ')') {
      const closed = stack.length > 1 ? stack.pop()! : f;
      if (closed.sub) newline(closed.openDepth);
      emit(w);
      continue;
    }
    if (w.text === ',') {
      emit(w);
      newline(content);
      prev = undefined;
      continue;
    }
    if (w.text === ';') {
      emit(w);
      newline(0);
      if (k < ws.length - 1) lines.push({ depth: 0, text: '' });
      stack.length = 1;
      prev = undefined;
      continue;
    }
    emit(w);
  }
  newline(0);
  return lines.map((l) => (l.text ? unit.repeat(l.depth) + l.text : '')).join('\n');
}

/**
 * The query on one line. Comments go, except /*+ optimizer hints *\/, which
 * change the plan. Spaces go only next to , ( ) ; where no two tokens can
 * merge: "a - -1" keeps its spaces because "--" would start a comment.
 */
export function minifySql(sql: string): string {
  let out = '';
  let pendingSpace = false;
  for (const t of tokenizeSql(sql)) {
    if (t.type === 'ws' || (t.type === 'comment' && !t.text.startsWith('/*+'))) {
      pendingSpace = true;
      continue;
    }
    const last = out[out.length - 1] ?? '';
    const tight = [',', ')', ';'].includes(t.text) || last === ',' || last === '(' || last === '';
    if (pendingSpace && !tight) out += ' ';
    out += t.text;
    pendingSpace = false;
  }
  return out;
}
