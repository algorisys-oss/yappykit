/**
 * Just enough syntax colouring for a picture of code.
 *
 * A picture needs the colours to look right to a reader, not a parser that
 * could compile the code, so each language is a short list of patterns tried
 * in order at each position: comments and strings first, because a keyword
 * inside either is not a keyword. Anything no pattern matches is plain text,
 * one character at a time, so every character of the input comes back out
 * and the lines rebuild the code exactly. Comments and strings may span lines;
 * they are cut at each newline into one token per line.
 */

export type Kind = 'plain' | 'keyword' | 'string' | 'number' | 'comment' | 'function' | 'type' | 'property' | 'tag';

export interface Token {
  text: string;
  kind: Kind;
}

type Rule = [RegExp, Kind | 'ident'];

interface Lang {
  rules: Rule[];
  keywords: ReadonlySet<string>;
  /** SQL keywords are matched in any case. */
  anyCase?: boolean;
  /** A capitalised name is a type in these languages. */
  types?: boolean;
}

const words = (s: string) => new Set(s.split(/\s+/).filter(Boolean));

const DQ = /"(?:[^"\\\n]|\\.)*"?/y;
const SQ = /'(?:[^'\\\n]|\\.)*'?/y;
const BT = /`(?:[^`\\]|\\[\s\S])*`?/y;
const SLASH = /\/\/[^\n]*/y;
const BLOCK = /\/\*[\s\S]*?(?:\*\/|$)/y;
const HASH = /#[^\n]*/y;
const NUM = /(?:0[xX][\da-fA-F_]+|\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?)\b/y;
const IDENT = /[A-Za-z_$][\w$]*/y;

const C_LIKE = (keywords: string, extra: Rule[] = []): Lang => ({
  rules: [[SLASH, 'comment'], [BLOCK, 'comment'], ...extra, [DQ, 'string'], [SQ, 'string'], [NUM, 'number'], [IDENT, 'ident']],
  keywords: words(keywords),
  types: true,
});

const JS_WORDS =
  'abstract as async await break case catch class const continue debugger declare default delete do else enum export extends false finally for from function get if implements import in instanceof interface keyof let new null of private protected public readonly return satisfies set static super switch this throw true try type typeof undefined var void while with yield';

const LANGS: Record<string, Lang> = {
  plain: { rules: [], keywords: new Set() },
  javascript: C_LIKE(JS_WORDS, [[BT, 'string']]),
  typescript: C_LIKE(JS_WORDS, [[BT, 'string']]),
  java: C_LIKE(
    'abstract boolean break byte case catch char class const continue default do double else enum extends false final finally float for if implements import instanceof int interface long new null package private protected public record return short static super switch this throw throws true try var void volatile while',
    [[/@\w+/y, 'keyword']],
  ),
  go: C_LIKE(
    'break case chan const continue default defer else fallthrough false for func go goto if import interface map nil package range return select struct switch true type var',
    [[BT, 'string']],
  ),
  rust: C_LIKE(
    'as async await break const continue crate dyn else enum extern false fn for if impl in let loop match mod move mut pub ref return self Self static struct super trait true type unsafe use where while',
    [[/#!?\[[^\]\n]*\]/y, 'keyword']],
  ),
  python: {
    rules: [
      [/[rbfuRBFU]{0,2}("""|''')[\s\S]*?(?:\1|$)/y, 'string'],
      [HASH, 'comment'],
      [/[rbfuRBFU]{0,2}"(?:[^"\\\n]|\\.)*"?/y, 'string'],
      [/[rbfuRBFU]{0,2}'(?:[^'\\\n]|\\.)*'?/y, 'string'],
      [/@[\w.]+/y, 'keyword'],
      [NUM, 'number'],
      [IDENT, 'ident'],
    ],
    keywords: words(
      'and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield match case self',
    ),
    types: true,
  },
  bash: {
    rules: [
      [/(?<![^\s;])#[^\n]*/y, 'comment'],
      [DQ, 'string'],
      [SQ, 'string'],
      [/\$\{[^}\n]*\}?|\$[\w@#?*!$-]/y, 'property'],
      [NUM, 'number'],
      [/[A-Za-z_][\w-]*/y, 'ident'],
    ],
    keywords: words('if then else elif fi for while until do done case esac in function return local export readonly echo exit set unset source'),
  },
  sql: {
    rules: [[/--[^\n]*/y, 'comment'], [BLOCK, 'comment'], [SQ, 'string'], [DQ, 'property'], [NUM, 'number'], [IDENT, 'ident']],
    keywords: words(
      'select from where and or not insert into values update set delete create table drop alter add column index view join left right inner outer full cross on as group by order having limit offset distinct union all is null like in between exists case when then else end primary key foreign references default unique asc desc count sum avg min max with returning',
    ),
    anyCase: true,
  },
  json: {
    rules: [[/"(?:[^"\\\n]|\\.)*"(?=\s*:)/y, 'property'], [DQ, 'string'], [/-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/y, 'number'], [IDENT, 'ident']],
    keywords: words('true false null'),
  },
  css: {
    rules: [
      [BLOCK, 'comment'],
      [DQ, 'string'],
      [SQ, 'string'],
      [/@[\w-]+/y, 'keyword'],
      [/#[\da-fA-F]{3,8}\b/y, 'number'],
      [/--[\w-]+|[a-zA-Z-][\w-]*(?=\s*:(?!:))/y, 'property'],
      [/-?(?:\d*\.)?\d+(?:px|em|rem|%|vh|vw|vmin|vmax|s|ms|deg|fr|ch)?/y, 'number'],
      [/[a-zA-Z-][\w-]*/y, 'ident'],
    ],
    keywords: words('important !important'),
  },
  html: {
    rules: [
      [/<!--[\s\S]*?(?:-->|$)/y, 'comment'],
      [/<\/?[\w-]+/y, 'tag'],
      [/[\w:-]+(?==)/y, 'property'],
      [/(?<==\s*)"[^"]*"?|(?<==\s*)'[^']*'?/y, 'string'],
    ],
    keywords: new Set(),
  },
};

export const LANGUAGES = [
  { id: 'javascript', label: 'JavaScript' },
  { id: 'typescript', label: 'TypeScript' },
  { id: 'python', label: 'Python' },
  { id: 'html', label: 'HTML' },
  { id: 'css', label: 'CSS' },
  { id: 'json', label: 'JSON' },
  { id: 'sql', label: 'SQL' },
  { id: 'bash', label: 'Shell' },
  { id: 'go', label: 'Go' },
  { id: 'rust', label: 'Rust' },
  { id: 'java', label: 'Java' },
  { id: 'plain', label: 'Plain text' },
] as const;

export type LanguageId = (typeof LANGUAGES)[number]['id'];

function classify(word: string, lang: Lang, code: string, end: number): Kind {
  if (lang.keywords.has(lang.anyCase ? word.toLowerCase() : word)) return 'keyword';
  if (/^\s*\(/.test(code.slice(end, end + 40))) return 'function';
  if (lang.types && /^[A-Z][a-z]/.test(word)) return 'type';
  return 'plain';
}

/** The code as lines of tokens; joining every token's text rebuilds it. */
export function tokenize(code: string, language: LanguageId): Token[][] {
  const lang = LANGS[language] ?? LANGS.plain!;
  const flat: Token[] = [];
  const push = (text: string, kind: Kind) => {
    const last = flat[flat.length - 1];
    if (last && last.kind === kind && kind === 'plain') last.text += text;
    else flat.push({ text, kind });
  };
  let i = 0;
  outer: while (i < code.length) {
    for (const [re, kind] of lang.rules) {
      re.lastIndex = i;
      const m = re.exec(code);
      if (m && m[0].length > 0) {
        const end = i + m[0].length;
        push(m[0], kind === 'ident' ? classify(m[0], lang, code, end) : kind);
        i = end;
        continue outer;
      }
    }
    push(code[i]!, 'plain');
    i++;
  }
  const lines: Token[][] = [[]];
  for (const t of flat) {
    t.text.split('\n').forEach((part, n) => {
      if (n > 0) lines.push([]);
      if (part) lines[lines.length - 1]!.push({ text: part, kind: t.kind });
    });
  }
  return lines;
}
