/**
 * Splitting a POSIX shell command line into words, the way bash would before
 * running it. Enough of bash to read a pasted cURL command: quoting, escapes,
 * line continuations and the $'...' strings browsers emit in "Copy as cURL".
 * It does not expand variables, globs or command substitutions; a pasted
 * command is data here, never run.
 */

export class ShellParseError extends Error {}

const ANSI_SIMPLE: Record<string, string> = {
  n: '\n',
  t: '\t',
  r: '\r',
  a: '\x07',
  b: '\b',
  e: '\x1b',
  E: '\x1b',
  f: '\f',
  v: '\v',
  '\\': '\\',
  "'": "'",
  '"': '"',
  '?': '?',
};

/** Read one $'...' body starting just after the opening quote. Returns the text and the index after the closing quote. */
function readAnsiC(s: string, start: number, open: number): [string, number] {
  let out = '';
  let i = start;
  while (i < s.length) {
    const c = s[i]!;
    if (c === "'") return [out, i + 1];
    if (c !== '\\') {
      out += c;
      i++;
      continue;
    }
    const n = s[i + 1];
    if (n === undefined) break;
    if (n in ANSI_SIMPLE) {
      out += ANSI_SIMPLE[n];
      i += 2;
      continue;
    }
    const hex = (len: number) => {
      const m = new RegExp(`^[0-9a-fA-F]{1,${len}}`).exec(s.slice(i + 2));
      return m ? m[0] : '';
    };
    if (n === 'x') {
      const h = hex(2);
      if (h) {
        out += String.fromCharCode(parseInt(h, 16));
        i += 2 + h.length;
        continue;
      }
    } else if (n === 'u' || n === 'U') {
      const h = hex(n === 'u' ? 4 : 8);
      if (h) {
        out += String.fromCodePoint(parseInt(h, 16));
        i += 2 + h.length;
        continue;
      }
    } else if (/[0-7]/.test(n)) {
      const m = /^[0-7]{1,3}/.exec(s.slice(i + 1))!;
      out += String.fromCharCode(parseInt(m[0], 8) & 0xff);
      i += 1 + m[0].length;
      continue;
    }
    // An escape bash does not know is kept as written.
    out += '\\' + n;
    i += 2;
  }
  throw new ShellParseError(`The quote opened at position ${open + 1} is never closed.`);
}

export function splitShellWords(input: string): string[] {
  const words: string[] = [];
  let word = '';
  let inWord = false;
  let i = 0;
  const s = input;

  while (i < s.length) {
    const c = s[i]!;
    if (c === '\\') {
      const n = s[i + 1];
      if (n === '\n') {
        i += 2;
        continue;
      }
      if (n === '\r' && s[i + 2] === '\n') {
        i += 3;
        continue;
      }
      if (n !== undefined) {
        word += n;
        inWord = true;
        i += 2;
        continue;
      }
      i++;
      continue;
    }
    if (c === "'") {
      const end = s.indexOf("'", i + 1);
      if (end === -1) throw new ShellParseError(`The quote opened at position ${i + 1} is never closed.`);
      word += s.slice(i + 1, end);
      inWord = true;
      i = end + 1;
      continue;
    }
    if (c === '$' && s[i + 1] === "'") {
      const [text, next] = readAnsiC(s, i + 2, i + 1);
      word += text;
      inWord = true;
      i = next;
      continue;
    }
    if (c === '"') {
      const open = i;
      i++;
      let closed = false;
      while (i < s.length) {
        const d = s[i]!;
        if (d === '"') {
          closed = true;
          i++;
          break;
        }
        if (d === '\\') {
          const n = s[i + 1];
          if (n === '\n') {
            i += 2;
            continue;
          }
          if (n !== undefined && '"\\$`'.includes(n)) {
            word += n;
            i += 2;
            continue;
          }
        }
        word += d;
        i++;
      }
      if (!closed) throw new ShellParseError(`The quote opened at position ${open + 1} is never closed.`);
      inWord = true;
      continue;
    }
    if (c === ' ' || c === '\t' || c === '\n' || c === '\r') {
      if (inWord) words.push(word);
      word = '';
      inWord = false;
      i++;
      continue;
    }
    word += c;
    inWord = true;
    i++;
  }
  if (inWord) words.push(word);
  return words;
}
