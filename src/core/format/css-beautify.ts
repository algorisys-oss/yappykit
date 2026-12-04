/**
 * A CSS beautifier: one declaration a line, nested blocks indented, a blank
 * line between rules. Like the minifier beside it (./css), it changes only
 * whitespace: values, selectors, strings, url() bodies and comments keep every
 * character, so the formatted file means exactly what the original meant.
 *
 * The scan is one pass over the text, so a 2 MB stylesheet formats well inside
 * a second on a phone; past that the page says so rather than freezing.
 */

export const MAX_CSS_CHARS = 2_000_000;

export interface CssFormatOptions {
  /** One level of indent. Default two spaces. */
  indent?: string;
}

/** Text between the structural characters. Raw parts (strings, url(), comments) are never touched. */
type Seg = { raw: boolean; text: string };
type Kind = 'open' | 'close' | 'decl' | 'stmt' | 'comment';

const squash = (segs: readonly Seg[]) =>
  segs
    .map((s) => (s.raw ? s.text : s.text.replace(/\s+/g, ' ')))
    .join('')
    .trim();

/** Split at commas outside brackets and raw parts: "h1, :is(a, b)" is two selectors, not three. */
function splitSelectors(segs: readonly Seg[]): string[] {
  const out: string[] = [];
  let cur = '';
  let depth = 0;
  for (const s of segs) {
    if (s.raw) {
      cur += s.text;
      continue;
    }
    for (const c of s.text.replace(/\s+/g, ' ')) {
      if (c === '(' || c === '[') depth++;
      else if (c === ')' || c === ']') depth--;
      if (c === ',' && depth === 0) {
        out.push(cur.trim());
        cur = '';
      } else cur += c;
    }
  }
  out.push(cur.trim());
  return out;
}

/** "color :red" as "color: red". The first colon outside raw parts is the declaration's. */
function declaration(segs: readonly Seg[]): string {
  let prop = '';
  for (const [i, s] of segs.entries()) {
    const at = s.raw ? -1 : s.text.indexOf(':');
    if (at < 0) {
      prop += s.text;
      continue;
    }
    const value = squash([{ raw: false, text: s.text.slice(at + 1) }, ...segs.slice(i + 1)]);
    return `${squash([{ raw: false, text: prop + s.text.slice(0, at) }])}: ${value}`;
  }
  return squash(segs);
}

export function formatCss(css: string, options: CssFormatOptions = {}): string {
  if (css.length > MAX_CSS_CHARS) {
    const mb = (css.length / 1_000_000).toFixed(1);
    throw new RangeError(`That is ${mb} MB of CSS. This formats up to 2 MB at a time: split the file and format it in parts.`);
  }
  const unit = options.indent ?? '  ';
  const lines: { depth: number; text: string; kind: Kind }[] = [];
  const out: string[] = [];
  const emit = (kind: Kind, text: string) => {
    const prev = lines[lines.length - 1];
    if (prev && ((kind === 'open' && prev.kind !== 'open' && prev.kind !== 'comment') || (prev.kind === 'close' && kind !== 'close'))) {
      out.push('');
    }
    lines.push({ depth: stack.length, text, kind });
    const pad = unit.repeat(stack.length);
    out.push(text.split('\n').map((l, i) => (i === 0 ? pad + l : l)).join('\n'));
  };

  let segs: Seg[] = [];
  const hasContent = () => segs.some((s) => s.raw || s.text.trim() !== '');
  const add = (raw: boolean, text: string) => {
    const last = segs[segs.length - 1];
    if (!raw && last && !last.raw) last.text += text;
    else segs.push({ raw, text });
  };

  const stack: number[] = [];
  let line = 1;
  let paren = 0;
  let i = 0;
  while (i < css.length) {
    const c = css[i]!;
    if (c === '\n') line++;
    if (c === '/' && css[i + 1] === '*') {
      const end = css.indexOf('*/', i + 2);
      const j = end < 0 ? css.length : end + 2;
      const text = css.slice(i, j);
      line += text.split('\n').length - 1;
      if (hasContent()) add(true, text);
      else emit('comment', text);
      i = j;
    } else if (c === '"' || c === "'") {
      let j = i + 1;
      while (j < css.length && css[j] !== c && css[j] !== '\n') j += css[j] === '\\' ? 2 : 1;
      add(true, css.slice(i, j + 1));
      i = j + 1;
    } else if (/^url\(\s*[^'"\s)]/i.test(css.slice(i, i + 6)) && !/[\w-]/.test(css[i - 1] ?? '')) {
      // An unquoted url() may hold ; and { in a data URL. It is one raw part.
      const end = css.indexOf(')', i);
      const j = end < 0 ? css.length : end + 1;
      add(true, css.slice(i, j));
      i = j;
    } else if (c === '(') {
      paren++;
      add(false, c);
      i++;
    } else if (c === ')') {
      paren = Math.max(0, paren - 1);
      add(false, c);
      i++;
    } else if (c === '{' && paren === 0) {
      const head = squash(segs);
      const sel = head.startsWith('@') ? head : splitSelectors(segs).join(`,\n${unit.repeat(stack.length)}`);
      emit('open', `${sel} {`);
      stack.push(line);
      segs = [];
      i++;
    } else if (c === '}' && paren === 0) {
      if (!stack.length) throw new SyntaxError(`There is a } on line ${line} with no { before it.`);
      if (hasContent()) emit('decl', `${declaration(segs)};`);
      segs = [];
      stack.pop();
      emit('close', '}');
      i++;
    } else if (c === ';' && paren === 0) {
      if (hasContent()) emit(stack.length ? 'decl' : 'stmt', `${stack.length ? declaration(segs) : squash(segs)};`);
      segs = [];
      i++;
    } else {
      add(false, c);
      i++;
    }
  }
  if (stack.length) throw new SyntaxError(`The { on line ${stack[stack.length - 1]} is never closed.`);
  if (hasContent()) emit('stmt', squash(segs));
  return out.length ? `${out.join('\n')}\n` : '';
}
