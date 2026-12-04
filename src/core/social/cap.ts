/**
 * The input cap for the social text tools. They work on the main thread as
 * you type, and each is one or a few linear passes, so 500,000 characters
 * (far longer than any post, caption or thread) keeps a full rerun well under
 * a second even on a slow phone. Past it the page says so instead of freezing.
 */
export const MAX_SOCIAL_CHARS = 500_000;

/** Null when the text is within the cap; otherwise what to tell the visitor. */
export function capMessage(length: number, max = MAX_SOCIAL_CHARS): string | null {
  if (length <= max) return null;
  return `That is ${length.toLocaleString('en')} characters. This page takes up to ${max.toLocaleString('en')} characters at a time, so it stays quick while you type. Split the text and run it in parts.`;
}
