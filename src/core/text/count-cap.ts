/**
 * The input cap for the counting pages (word, character, sentence, paragraph,
 * line counters, reading time, text analyzer). They count on the main thread
 * as you type, so the cap keeps one full recount well under a second. Measured
 * on a laptop, the heaviest page (the text analyzer) takes about 0.25 s on
 * 500,000 characters of its worst input, a long run of full stops that do not
 * end sentences; a slow phone is several times slower. 500,000 characters is
 * roughly 85,000 words, the length of a full novel.
 */
export const MAX_COUNT_CHARS = 500_000;

/** Null when the text is within the cap; otherwise what to tell the visitor. */
export function capMessage(length: number): string | null {
  if (length <= MAX_COUNT_CHARS) return null;
  return `That is ${length.toLocaleString('en')} characters. This page counts up to ${MAX_COUNT_CHARS.toLocaleString('en')} at a time, so it stays quick while you type. Split the text and count it in parts.`;
}
