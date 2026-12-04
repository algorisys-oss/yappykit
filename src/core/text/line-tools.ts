/**
 * The line jobs lines.ts and clean.ts do not cover: trimming only one end,
 * squeezing blank lines down to one, numbering with a chosen start, separator
 * and padding (and taking numbers off again), the input cap, and the counts
 * the pages show ("Trimmed 4 of 12 lines").
 *
 * Every function keeps the text's own line breaks, so a Windows file stays a
 * Windows file after a trim or a numbering.
 */

/**
 * These tools run on the main thread as you type. Sorting a million characters
 * of very short lines with the natural collator takes about a third of a second
 * on a laptop, so this keeps the worst case under a second on a slow phone.
 */
export const MAX_LINE_INPUT_CHARS = 1_000_000;

export function checkLineInput(text: string): void {
  if (text.length > MAX_LINE_INPUT_CHARS) {
    const mb = (text.length / 1_000_000).toFixed(1);
    throw new Error(`That is ${mb} MB of text. This tool takes up to 1 MB at a time: split it and run it in parts.`);
  }
}

const BREAK = /\r\n|\n|\r/;

/** The lines, with one final line break not counted as an empty last line (as processLines does). */
function splitLines(text: string): string[] {
  if (text === '') return [];
  return text.replace(/(\r\n|\n|\r)$/, '').split(BREAK);
}

export function countLines(text: string): number {
  return splitLines(text).length;
}

/** Rewrites each line's text, leaving every line break exactly as it was. */
function mapLines(text: string, fn: (line: string, index: number, count: number) => string): string {
  if (text === '') return '';
  const parts = text.split(/(\r\n|\n|\r)/);
  // Lines sit at the even indexes; a final break leaves an empty last one that is not a line.
  const count = (parts.length + 1) / 2 - (/(\r\n|\n|\r)$/.test(text) ? 1 : 0);
  return parts.map((p, i) => (i % 2 === 0 && i / 2 < count ? fn(p, i / 2, count) : p)).join('');
}

/**
 * Spaces and tabs only: a no-break space at the start of a line is nearly
 * always deliberate, and the Remove Extra Spaces tool handles the odd ones.
 */
export function trimLines(text: string, ends: 'both' | 'start' | 'end'): string {
  return mapLines(text, (l) => {
    let s = l;
    if (ends !== 'end') s = s.replace(/^[ \t]+/, '');
    if (ends !== 'start') s = s.replace(/[ \t]+$/, '');
    return s;
  });
}

/** One blank line between paragraphs, none before the first or after the last. */
export function squeezeBlankLines(text: string): string {
  const eol = text.includes('\r\n') ? '\r\n' : '\n';
  const out: string[] = [];
  for (const line of splitLines(text)) {
    const blank = line.trim() === '';
    if (blank && (out.length === 0 || out[out.length - 1] === '')) continue;
    out.push(blank ? '' : line);
  }
  if (out[out.length - 1] === '') out.pop();
  return out.join(eol);
}

export interface NumberOptions {
  /** The first line's number. Default 1. */
  start?: number;
  /** What goes between the number and the line. Default ". ". */
  separator?: string;
  /** Line the numbers up to the widest one. Default none. */
  pad?: 'none' | 'spaces' | 'zeros';
}

export function addLineNumbers(text: string, opts: NumberOptions): string {
  const start = opts.start ?? 1;
  const sep = opts.separator ?? '. ';
  const pad = opts.pad ?? 'none';
  return mapLines(text, (line, i, count) => {
    const n = start + i;
    let label = String(n);
    if (pad !== 'none') {
      const width = Math.max(String(start).length, String(start + count - 1).length);
      label =
        pad === 'spaces'
          ? label.padStart(width)
          : (n < 0 ? '-' : '') + String(Math.abs(n)).padStart(width - (n < 0 ? 1 : 0), '0');
    }
    return label + sep + line;
  });
}

// "1. ", "1) ", "1: ", "[1] ", "(1) ", "1 - ", "1 | ", "1<tab>" and "1 ". A dot
// must be followed by a space or the line's end, so "3.5 kg" keeps its number.
const LINE_NUMBER =
  /^[ \t]*(?:\[\d+\]|\(\d+\)|\d+(?:[.):](?=[ \t]|$)|[ \t]+[-|](?=[ \t]|$)|(?=[ \t])))[ \t]?/;

export function removeLineNumbers(text: string): string {
  return mapLines(text, (l) => l.replace(LINE_NUMBER, ''));
}

/** How many output lines hold text that no input line had (repeats matched one for one). */
export function editedLines(before: string, after: string): number {
  const pool = new Map<string, number>();
  for (const l of splitLines(before)) pool.set(l, (pool.get(l) ?? 0) + 1);
  let edited = 0;
  for (const l of splitLines(after)) {
    const left = pool.get(l) ?? 0;
    if (left > 0) pool.set(l, left - 1);
    else edited++;
  }
  return edited;
}

/** How many places now hold a different line than before: the lines a sort or shuffle moved. */
export function movedLines(before: string, after: string): number {
  const a = splitLines(before);
  const b = splitLines(after);
  let moved = 0;
  for (let i = 0; i < b.length; i++) if (a[i] !== b[i]) moved++;
  return moved;
}

/** "1 line", "1,200 lines": for the counts under each tool's result. */
export function nLines(n: number): string {
  return `${n.toLocaleString('en')} ${n === 1 ? 'line' : 'lines'}`;
}
