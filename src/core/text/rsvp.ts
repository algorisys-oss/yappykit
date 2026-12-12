/**
 * Rapid serial visual presentation: one word at a time, in one place, so the
 * eye never has to move. Each word is aligned on its focus letter, a little
 * left of centre, which is where the eye naturally lands in a word.
 */

export function readWords(text: string): string[] {
  return text.split(/\s+/).filter(Boolean);
}

/** The index of the letter to align on and colour. Leading punctuation is skipped. */
export function focusIndex(word: string): number {
  const lead = word.length - word.replace(/^[^\p{L}\p{N}]+/u, '').length;
  const n = word.length - lead;
  const at = n <= 1 ? 0 : n <= 5 ? 1 : n <= 9 ? 2 : n <= 13 ? 3 : 4;
  return Math.min(word.length - 1, lead + at);
}

/** How long a word stays up: a pause at a full stop, a shorter one at a comma, a little more for a long word. */
export function wordDelayMs(word: string, wpm: number): number {
  let factor = 1;
  if (/[.!?…]["'”’)]*$/.test(word)) factor = 2;
  else if (/[,;:—–]["'”’)]*$/.test(word)) factor = 1.5;
  else if (word.replace(/[^\p{L}\p{N}]/gu, '').length >= 12) factor = 1.3;
  return Math.round((60_000 / wpm) * factor);
}

export function readingMinutes(words: number, wpm: number): number {
  return words / wpm;
}
