/**
 * Case conversion. The identifier styles (camel, snake, ...) split the text
 * into words and join them again; the prose styles (title, sentence, upper,
 * lower) keep the text's own spaces and punctuation and only change letters.
 */

export type CaseId =
  | 'camel'
  | 'pascal'
  | 'snake'
  | 'constant'
  | 'kebab'
  | 'dot'
  | 'path'
  | 'title'
  | 'sentence'
  | 'upper'
  | 'lower';

export const CASES: readonly { id: CaseId; label: string; example: string }[] = [
  { id: 'camel', label: 'camelCase', example: 'userId' },
  { id: 'pascal', label: 'PascalCase', example: 'UserId' },
  { id: 'snake', label: 'snake_case', example: 'user_id' },
  { id: 'constant', label: 'CONSTANT_CASE', example: 'USER_ID' },
  { id: 'kebab', label: 'kebab-case', example: 'user-id' },
  { id: 'dot', label: 'dot.case', example: 'user.id' },
  { id: 'path', label: 'path/case', example: 'user/id' },
  { id: 'title', label: 'Title Case', example: 'User Id' },
  { id: 'sentence', label: 'Sentence case', example: 'User id' },
  { id: 'upper', label: 'UPPERCASE', example: 'USER ID' },
  { id: 'lower', label: 'lowercase', example: 'user id' },
];

/**
 * Words in an identifier or a phrase. A hump starts a word (helloWorld), and
 * so does the last capital of a run followed by lower case (XMLHttp is XML +
 * Http). Digits stay with the word they touch.
 */
export function splitWords(text: string): string[] {
  const words: string[] = [];
  for (const chunk of text.match(/[\p{L}\p{N}]+/gu) ?? []) {
    const parts = chunk
      .replace(/(\p{Ll}|\p{N})(\p{Lu})/gu, '$1\u0000$2')
      .replace(/(\p{Lu})(\p{Lu}\p{Ll})/gu, '$1\u0000$2')
      .split('\u0000');
    words.push(...parts);
  }
  return words;
}

const cap = (w: string) => (w ? w[0]!.toUpperCase() + w.slice(1).toLowerCase() : w);

const SMALL = new Set(
  'a an the and but or nor for so yet as at by in of off on per to up via vs'.split(' '),
);

function titleLine(line: string): string {
  const words = [...line.matchAll(/[\p{L}\p{N}']+/gu)];
  let out = '';
  let last = 0;
  words.forEach((m, i) => {
    const w = m[0].toLowerCase();
    const edge = i === 0 || i === words.length - 1;
    out += line.slice(last, m.index) + (!edge && SMALL.has(w) ? w : cap(w));
    last = m.index! + m[0].length;
  });
  return out + line.slice(last);
}

function sentenceLine(line: string): string {
  return line
    .toLowerCase()
    .replace(/(^\s*|[.!?]\s+)(\p{L})/gu, (_, before: string, letter: string) => before + letter.toUpperCase())
    .replace(/\bi\b/g, 'I');
}

function joinWords(words: string[], id: CaseId): string {
  const lower = words.map((w) => w.toLowerCase());
  switch (id) {
    case 'camel':
      return lower.map((w, i) => (i === 0 ? w : cap(w))).join('');
    case 'pascal':
      return lower.map(cap).join('');
    case 'snake':
      return lower.join('_');
    case 'constant':
      return words.map((w) => w.toUpperCase()).join('_');
    case 'kebab':
      return lower.join('-');
    case 'dot':
      return lower.join('.');
    default:
      return lower.join('/');
  }
}

function convertLine(line: string, id: CaseId): string {
  switch (id) {
    case 'upper':
      return line.toUpperCase();
    case 'lower':
      return line.toLowerCase();
    case 'title':
      return titleLine(line);
    case 'sentence':
      return sentenceLine(line);
    default:
      return joinWords(splitWords(line), id);
  }
}

/** Converts each line on its own, keeping the line breaks as they were. */
export function convertCase(text: string, id: CaseId): string {
  return text
    .split(/(\r\n|\n|\r)/)
    .map((part, i) => (i % 2 === 1 ? part : convertLine(part, id)))
    .join('');
}
