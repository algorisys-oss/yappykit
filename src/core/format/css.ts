/**
 * A careful CSS minifier: it removes comments and whitespace and nothing else.
 * It does not rewrite values (no colour shortening, no merging of rules),
 * which is where minifiers break stylesheets.
 */

type Tok = { t: 'ws' | 'str' | 'comment' | 'url' | 'punct' | 'word'; v: string };

function tokenize(css: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < css.length) {
    const c = css[i]!;
    if (/\s/.test(c)) {
      let j = i;
      while (j < css.length && /\s/.test(css[j]!)) j++;
      out.push({ t: 'ws', v: ' ' });
      i = j;
    } else if (c === '/' && css[i + 1] === '*') {
      const end = css.indexOf('*/', i + 2);
      const j = end < 0 ? css.length : end + 2;
      out.push({ t: 'comment', v: css.slice(i, j) });
      i = j;
    } else if (c === '"' || c === "'") {
      let j = i + 1;
      while (j < css.length && css[j] !== c && css[j] !== '\n') j += css[j] === '\\' ? 2 : 1;
      out.push({ t: 'str', v: css.slice(i, j + 1) });
      i = j + 1;
    } else if (/^url\(\s*[^'"\s)]/i.test(css.slice(i, i + 6)) && !/[\w-]/.test(css[i - 1] ?? '')) {
      // An unquoted url() is one token: it may hold ; , and spaces-free data.
      const end = css.indexOf(')', i);
      const j = end < 0 ? css.length : end + 1;
      out.push({ t: 'url', v: css.slice(i, j).replace(/^url\(\s*/i, 'url(').replace(/\s*\)$/, ')') });
      i = j;
    } else if ('{}:;,>~+()!'.includes(c)) {
      out.push({ t: 'punct', v: c });
      i++;
    } else {
      let j = i;
      while (j < css.length && !/[\s{}:;,>~+()!'"]/.test(css[j]!) && !(css[j] === '/' && css[j + 1] === '*')) {
        j += css[j] === '\\' ? 2 : 1;
      }
      out.push({ t: 'word', v: css.slice(i, j) });
      i = j;
    }
  }
  return out;
}

const TIGHT = new Set(['{', '}', ';', ',', '>', '~', '!']);

export function minifyCss(css: string): string {
  const toks = tokenize(css).flatMap((t): Tok[] =>
    t.t === 'comment' ? (t.v.startsWith('/*!') ? [t] : [{ t: 'ws', v: ' ' }]) : [t],
  );
  // Merge runs of whitespace left by removed comments.
  const flat: Tok[] = [];
  for (const t of toks) {
    if (t.t === 'ws' && flat[flat.length - 1]?.t === 'ws') continue;
    flat.push(t);
  }

  // A ":" belongs to a declaration when its statement ends in ; or } before
  // any {. Otherwise it is in a selector, where "a :hover" and "a:hover" differ.
  const declColon = (at: number) => {
    let depth = 0;
    for (let k = at + 1; k < flat.length; k++) {
      const v = flat[k]!.t === 'punct' ? flat[k]!.v : '';
      if (v === '(') depth++;
      else if (v === ')') depth--;
      else if (depth <= 0 && (v === ';' || v === '}')) return true;
      else if (depth <= 0 && v === '{') return false;
    }
    return true;
  };

  let paren = 0;
  const tight: boolean[] = flat.map((t, k) => {
    if (t.t !== 'punct') return false;
    if (t.v === '(') paren++;
    if (t.v === ')') paren--;
    if (TIGHT.has(t.v)) return true;
    if (t.v === '+') return paren === 0;
    if (t.v === ':') return declColon(k);
    return false;
  });

  let out = '';
  paren = 0;
  for (let k = 0; k < flat.length; k++) {
    const t = flat[k]!;
    if (t.t === 'ws') {
      const prev = flat[k - 1];
      const next = flat[k + 1];
      if (!prev || !next) continue;
      if (tight[k - 1] || tight[k + 1]) continue;
      if (prev.t === 'punct' && prev.v === '(') continue;
      if (next.t === 'punct' && next.v === ')') continue;
      if (prev.t === 'comment' || next.t === 'comment') continue;
      out += ' ';
      continue;
    }
    if (t.t === 'punct' && t.v === ';') {
      // The last declaration in a block needs no semicolon; nor does an empty one.
      let n = k + 1;
      while (flat[n]?.t === 'ws') n++;
      if (flat[n]?.v === '}' || flat[n]?.v === ';') continue;
    }
    out += t.v;
  }
  return out.trim();
}
