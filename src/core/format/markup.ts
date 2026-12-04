/**
 * A forgiving tokenizer for HTML and XML: tags, text, comments, doctypes,
 * CDATA and processing instructions, with the original text of each kept so
 * a formatter can write it back unchanged. It does not build a tree; the
 * HTML and XML formatters each do that by their own rules.
 */

export type MarkupToken =
  | { type: 'text'; raw: string }
  | { type: 'comment'; raw: string }
  | { type: 'doctype'; raw: string }
  | { type: 'cdata'; raw: string }
  | { type: 'pi'; raw: string }
  | { type: 'open'; raw: string; name: string; selfClosing: boolean; start: number }
  | { type: 'close'; raw: string; name: string; start: number };

export interface TokenizeOptions {
  /** Elements whose content is text up to their closing tag (script, style). */
  rawText?: ReadonlySet<string>;
  caseSensitive?: boolean;
}

/** End of a tag starting at i, skipping > inside quoted attribute values. */
function tagEnd(s: string, i: number): number {
  let quote = '';
  for (let j = i; j < s.length; j++) {
    const c = s[j]!;
    if (quote) {
      if (c === quote) quote = '';
    } else if (c === '"' || c === "'") quote = c;
    else if (c === '>') return j + 1;
  }
  return s.length;
}

function until(s: string, i: number, end: string): number {
  const at = s.indexOf(end, i);
  return at < 0 ? s.length : at + end.length;
}

export function tokenizeMarkup(s: string, opts: TokenizeOptions = {}): MarkupToken[] {
  const out: MarkupToken[] = [];
  const norm = (n: string) => (opts.caseSensitive ? n : n.toLowerCase());
  let i = 0;
  let text = '';
  const flush = () => {
    if (text) out.push({ type: 'text', raw: text });
    text = '';
  };
  while (i < s.length) {
    if (s[i] !== '<') {
      const next = s.indexOf('<', i);
      const j = next < 0 ? s.length : next;
      text += s.slice(i, j);
      i = j;
      continue;
    }
    const rest = s.slice(i, i + 9);
    let j: number;
    if (rest.startsWith('<!--')) {
      flush();
      j = until(s, i + 4, '-->');
      out.push({ type: 'comment', raw: s.slice(i, j) });
    } else if (rest.startsWith('<![CDATA[')) {
      flush();
      j = until(s, i + 9, ']]>');
      out.push({ type: 'cdata', raw: s.slice(i, j) });
    } else if (rest.startsWith('<!')) {
      flush();
      // A DOCTYPE can carry an internal subset in [ ], which holds > of its own.
      const bracket = s.indexOf('[', i);
      const gt = s.indexOf('>', i);
      j = bracket >= 0 && gt >= 0 && bracket < gt ? until(s, until(s, bracket, ']'), '>') : gt < 0 ? s.length : gt + 1;
      out.push({ type: 'doctype', raw: s.slice(i, j) });
    } else if (rest.startsWith('<?')) {
      flush();
      j = until(s, i + 2, '>');
      out.push({ type: 'pi', raw: s.slice(i, j) });
    } else if (/^<\/[A-Za-z_:]/.test(rest)) {
      flush();
      j = until(s, i, '>');
      const name = s.slice(i + 2, j).match(/^[^\s>/]+/)![0];
      out.push({ type: 'close', raw: s.slice(i, j), name: norm(name), start: i });
    } else if (/^<[A-Za-z_:]/.test(rest)) {
      flush();
      j = tagEnd(s, i);
      const raw = s.slice(i, j);
      const name = norm(raw.slice(1).match(/^[^\s>/]+/)![0]);
      out.push({ type: 'open', raw, name, selfClosing: /\/\s*>$/.test(raw), start: i });
      if (opts.rawText?.has(name) && !/\/\s*>$/.test(raw)) {
        const close = s.slice(j).search(new RegExp(`</${name}[\\s>]`, 'i'));
        const end = close < 0 ? s.length : j + close;
        if (end > j) out.push({ type: 'text', raw: s.slice(j, end) });
        j = end;
      }
    } else {
      text += '<';
      j = i + 1;
    }
    i = j;
  }
  flush();
  return out;
}

/**
 * A tag with the whitespace between its attributes made single spaces and
 * none before the closing bracket. Attribute values are not touched.
 */
export function tidyTag(raw: string): string {
  let out = '';
  let quote = '';
  let space = false;
  for (let i = 0; i < raw.length; i++) {
    const c = raw[i]!;
    if (quote) {
      out += c;
      if (c === quote) quote = '';
      continue;
    }
    if (/\s/.test(c)) {
      space = true;
      continue;
    }
    const closing = c === '>' || (c === '/' && raw[i + 1] === '>');
    if (space && !closing && c !== '=' && !out.endsWith('=')) out += ' ';
    space = false;
    if (c === '"' || c === "'") quote = c;
    out += c;
  }
  return out;
}
