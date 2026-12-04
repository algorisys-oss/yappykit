/**
 * The Number to Words page's one call: words.ts's numberToWords with a letter
 * case and an input cap.
 *
 * words.ts already stops the whole part at 66 digits, but reads every digit
 * after the point aloud, so without a cap a pasted million-digit decimal would
 * build a million-word string on the main thread.
 */
import { numberToWords } from './words';
import { setCase, type LetterCase } from '../finance/amount-words';

export const MAX_NUMBER_CHARS = 200;

export function wordsFor(text: string, options: { and?: boolean; letterCase?: LetterCase | 'lower' } = {}): string {
  if (text.trim().length > MAX_NUMBER_CHARS) {
    throw new Error(`That number is too long. Keep it under ${MAX_NUMBER_CHARS} characters, digits after the point included.`);
  }
  const words = numberToWords(text, { and: options.and ?? false });
  const letterCase = options.letterCase ?? 'lower';
  return letterCase === 'lower' ? words : setCase(words, letterCase);
}
