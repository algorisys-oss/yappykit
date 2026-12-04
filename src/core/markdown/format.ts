/**
 * Tidies a Markdown file's style without changing what it renders as: one
 * bullet marker, # headings, ordered lists counted in order, one blank line
 * between blocks and no trailing spaces.
 *
 * It works line by line rather than parsing and re-printing. Re-printing from
 * a syntax tree rewrites everything it does not model (raw HTML, link
 * reference spacing, escapes), and a formatter that quietly rewrites the parts
 * nobody asked about is not one people trust. Each rule here only fires where
 * it is safe: code is never touched, and a blank line is never added inside a
 * list, where it would turn a tight list into a loose one.
 */

export interface FormatOptions {
  bullet: '-' | '*';
  renumber: boolean;
}

const FENCE = /^(\s*)(`{3,}|~{3,})/;
const BREAK = /^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/;
const ATX = /^ {0,3}(#{1,6})(?:[ \t]+(.*))?$/;
const SETEXT = /^ {0,3}(=+|-+)[ \t]*$/;
const BULLET = /^(\s*)[*+-]([ \t]+|$)/;
const ORDERED = /^(\s*)(\d{1,9})([.)])([ \t]+|$)/;

/** Leading whitespace as columns, a tab counting to the next multiple of four. */
function indentOf(line: string): number {
  let col = 0;
  for (const ch of line) {
    if (ch === ' ') col++;
    else if (ch === '\t') col += 4 - (col % 4);
    else break;
  }
  return col;
}

const blank = (s: string) => s.trim() === '';

/**
 * Trailing spaces and tabs, removed with a loop: /[ \t]+$/ retries from every
 * space in a long run that is not at the end, which is quadratic.
 */
function trimEnd(s: string): string {
  let e = s.length;
  while (e > 0 && (s[e - 1] === ' ' || s[e - 1] === '\t')) e--;
  return s.slice(0, e);
}

function headingText(rest: string | undefined): string {
  // A closing run of #s is decoration; "## Title ##" and "## Title" are one heading.
  const s = trimEnd(rest ?? '');
  let e = s.length;
  while (e > 0 && s[e - 1] === '#') e--;
  if (e === 0) return '';
  const before = s[e - 1];
  return (e < s.length && (before === ' ' || before === '\t') ? trimEnd(s.slice(0, e)) : s).trim();
}

export function formatMarkdown(md: string, opts: FormatOptions): string {
  const lines = md.split(/\r\n|\n|\r/);
  const out: string[] = [];
  let i = 0;

  // YAML front matter is data, not Markdown: copied exactly.
  if (lines[0] === '---') {
    const end = lines.findIndex((l, k) => k > 0 && (l === '---' || l === '...'));
    if (end > 0) {
      out.push(...lines.slice(0, end + 1));
      i = end + 1;
    }
  }

  // The next non-blank line after each line, found in one pass so long runs of blank lines stay linear.
  const nextText: (number | undefined)[] = new Array(lines.length);
  for (let k = lines.length - 1, n: number | undefined; k >= 0; k--) {
    nextText[k] = n;
    if (!blank(lines[k]!)) n = k;
  }

  let fence: { ch: string; len: number } | null = null;
  let inList = false;
  let paraStart = -1; // where a plain top-level paragraph began in `out`, or -1
  let prev: 'blank' | 'code' | 'text' | 'heading' | 'fence' | 'list' = 'blank';
  let needBlank = false;
  const counters = new Map<number, { next: number; delim: string }>();
  // Two bullet lists side by side stay two lists only while their markers
  // differ, so an adjacent list gets the other marker, as Prettier does.
  const bullets = new Map<number, { orig: string; mark: string }>();

  const last = () => out[out.length - 1];
  const ensureBlank = () => {
    if (out.length && last() !== '') out.push('');
  };
  const push = (line: string) => {
    if (needBlank && line !== '') ensureBlank();
    needBlank = false;
    if (line === '' && (out.length === 0 || last() === '')) return;
    out.push(line);
  };
  const endTopLevel = () => {
    inList = false;
    counters.clear();
    bullets.clear();
  };

  for (; i < lines.length; i++) {
    const raw = lines[i]!;

    if (fence) {
      out.push(raw);
      const close = raw.match(FENCE);
      if (close && close[2]![0] === fence.ch && close[2]!.length >= fence.len && blank(raw.slice(close[0].length))) {
        fence = null;
        if (!inList) needBlank = true;
        prev = 'fence';
      }
      continue;
    }

    if (blank(raw)) {
      paraStart = -1;
      if (prev === 'code') {
        // A blank line inside an indented code block belongs to it, so it is kept as is.
        const next = nextText[i];
        if (next !== undefined && indentOf(lines[next]!) >= 4) {
          out.push('');
          continue;
        }
      }
      push('');
      prev = 'blank';
      continue;
    }

    const indent = indentOf(raw);
    const nextLine = lines[i + 1];
    // Two or more trailing spaces are a hard line break when the paragraph goes on.
    const hardBreak = raw.endsWith('  ') && nextLine !== undefined && !blank(nextLine);
    const line = trimEnd(raw) + (hardBreak ? '  ' : '');

    // Indented code: four spaces after a blank line, outside a list.
    if (!inList && indent >= 4 && (prev === 'blank' || prev === 'code')) {
      out.push(trimEnd(raw));
      prev = 'code';
      continue;
    }

    const open = line.match(FENCE);
    if (open && (indent < 4 || inList)) {
      if (indent === 0) endTopLevel();
      if (!inList) ensureBlank();
      needBlank = false;
      out.push(raw);
      fence = { ch: open[2]![0]!, len: open[2]!.length };
      paraStart = -1;
      continue;
    }

    // An underline under a plain paragraph makes the paragraph a heading.
    const under = line.match(SETEXT);
    if (under && paraStart >= 0) {
      const text = out.splice(paraStart).map((l) => l.trim()).join(' ');
      ensureBlank();
      out.push(`${under[1]![0] === '=' ? '#' : '##'} ${text}`);
      needBlank = true;
      paraStart = -1;
      prev = 'heading';
      continue;
    }

    if (BREAK.test(line)) {
      if (indent === 0) endTopLevel();
      ensureBlank();
      needBlank = false;
      out.push('---');
      paraStart = -1;
      prev = 'text';
      continue;
    }

    const atx = indent === 0 ? line.match(ATX) : null;
    if (atx) {
      endTopLevel();
      const text = headingText(atx[2]);
      ensureBlank();
      needBlank = false;
      out.push(text ? `${atx[1]} ${text}` : atx[1]!);
      needBlank = true;
      paraStart = -1;
      prev = 'heading';
      continue;
    }

    const bullet = line.match(BULLET);
    if (bullet) {
      for (const k of [...counters.keys()]) if (k >= indent) counters.delete(k);
      for (const k of [...bullets.keys()]) if (k > indent) bullets.delete(k);
      const orig = line[bullet[1]!.length]!;
      const seen = bullets.get(indent);
      const other = opts.bullet === '-' ? '*' : '-';
      const mark = !seen ? opts.bullet : seen.orig === orig ? seen.mark : seen.mark === opts.bullet ? other : opts.bullet;
      bullets.set(indent, { orig, mark });
      push(bullet[1] + mark + line.slice(bullet[1]!.length + 1));
      inList = true;
      paraStart = -1;
      prev = 'list';
      continue;
    }

    const ordered = line.match(ORDERED);
    // Only "1." can start a list in the middle of a paragraph; any other number there is just text.
    if (ordered && (prev !== 'text' || inList || ordered[2] === '1')) {
      for (const k of [...counters.keys()]) if (k > indent) counters.delete(k);
      for (const k of [...bullets.keys()]) if (k >= indent) bullets.delete(k);
      const [, lead, num, delim] = ordered as unknown as [string, string, string, string];
      let n = Number(num);
      const c = counters.get(indent);
      if (c && c.delim === delim) n = opts.renumber ? c.next : n;
      counters.set(indent, { next: n + 1, delim });
      push(lead + (opts.renumber ? String(n) : num) + delim + line.slice(lead.length + num.length + 1));
      inList = true;
      paraStart = -1;
      prev = 'list';
      continue;
    }

    // Anything else is text: a paragraph line, a quote, HTML, or the continuation of a list item.
    if (indent === 0 && prev === 'blank') endTopLevel();
    const plain = !inList && indent < 4 && !/^\s*[>|<]/.test(line);
    if (plain && paraStart < 0) {
      push(line);
      paraStart = out.length - 1;
    } else {
      push(line);
      if (!plain) paraStart = -1;
    }
    prev = 'text';
  }

  while (out.length && last() === '') out.pop();
  return out.length ? out.join('\n') + '\n' : '';
}
