import { DecodeError } from './decode-error';

/** International Morse code (ITU-R M.1677-1): letters, digits and the punctuation it defines. */
const CODE: Record<string, string> = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..',
  J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.',
  S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..',
  '0': '-----', '1': '.----', '2': '..---', '3': '...--', '4': '....-', '5': '.....',
  '6': '-....', '7': '--...', '8': '---..', '9': '----.',
  '.': '.-.-.-', ',': '--..--', '?': '..--..', "'": '.----.', '!': '-.-.--', '/': '-..-.',
  '(': '-.--.', ')': '-.--.-', '&': '.-...', ':': '---...', ';': '-.-.-.', '=': '-...-',
  '+': '.-.-.', '-': '-....-', _: '..--.-', '"': '.-..-.', $: '...-..-', '@': '.--.-.',
};
const LETTER = Object.fromEntries(Object.entries(CODE).map(([k, v]) => [v, k]));

function encodeLine(line: string, offset: number): string {
  const words: string[] = [];
  let letters: string[] = [];
  let pos = offset;
  for (const ch of line) {
    pos += 1;
    if (/\s/.test(ch)) {
      if (letters.length) words.push(letters.join(' '));
      letters = [];
      continue;
    }
    const plain = ch.normalize('NFD').replace(/\p{M}/gu, '').toUpperCase();
    const code = CODE[plain === '’' ? "'" : plain];
    if (!code) throw new DecodeError(`"${ch}" at position ${pos} has no Morse code.`);
    letters.push(code);
  }
  if (letters.length) words.push(letters.join(' '));
  return words.join(' / ');
}

/** Text to Morse: one space between letters, " / " between words, line breaks kept. */
export function encodeMorse(text: string): string {
  let offset = 0;
  return text
    .split('\n')
    .map((line) => {
      const out = encodeLine(line.replace(/\r$/, ''), offset);
      offset += [...line].length + 1;
      return out;
    })
    .join('\n');
}

/**
 * Morse to text. Takes the dots and dashes people actually paste (·, •, −, –, _),
 * and a word gap written as "/", "|" or two or more spaces.
 */
export function decodeMorse(input: string): string {
  const s = input.replace(/[·•∙]/g, '.').replace(/[−–—_]/g, '-');
  let pos = 0;
  for (const ch of s) {
    pos += 1;
    if (!/[.\-/|\s]/.test(ch)) {
      throw new DecodeError(`This is not Morse code: "${[...input][pos - 1]}" at position ${pos} is not a dot, a dash or a space.`);
    }
  }
  const lines: string[] = [];
  let offset = 0;
  for (const line of s.split('\n')) {
    const words = line.replace(/\r$/, '').split(/\s*[/|]\s*| {2,}|\t+/);
    let at = offset;
    const out: string[] = [];
    for (const word of words) {
      const re = /[.-]+/g;
      let text = '';
      for (let m = re.exec(word); m; m = re.exec(word)) {
        const letter = LETTER[m[0]];
        if (!letter) {
          const where = line.indexOf(m[0], at - offset) + offset + 1;
          throw new DecodeError(`This is not Morse code: "${m[0]}" at position ${where} is not a Morse letter.`);
        }
        text += letter;
      }
      at = line.indexOf(word, at - offset) + offset + word.length;
      if (text) out.push(text);
    }
    lines.push(out.join(' '));
    offset += line.length + 1;
  }
  return lines.join('\n');
}
