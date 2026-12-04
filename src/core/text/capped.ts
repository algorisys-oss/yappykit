/**
 * The quote and fancy-letter conversions from ./clean, with the input cap that
 * lets them run on the main thread. Each is one linear pass: a million
 * characters take about a tenth of a second on a laptop, so even a slow phone
 * stays under a second. Past the cap the tool says so instead of freezing.
 */
import { fancyToPlain, smartenQuotes, straightenQuotes } from './clean';

export const MAX_CONVERT_CHARS = 1_000_000;

function guard(text: string): void {
  if (text.length > MAX_CONVERT_CHARS) {
    throw new Error(
      `That is ${text.length.toLocaleString('en')} characters. This tool takes up to ${MAX_CONVERT_CHARS.toLocaleString('en')} characters at a time: split the text and convert it in parts.`,
    );
  }
}

export function toStraightQuotes(text: string): string {
  guard(text);
  return straightenQuotes(text);
}

/** Straightened first, so text that is already half curly comes out consistent. */
export function toCurlyQuotes(text: string): string {
  guard(text);
  return smartenQuotes(straightenQuotes(text));
}

export function toPlainLetters(text: string): string {
  guard(text);
  return fancyToPlain(text);
}
