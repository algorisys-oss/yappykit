/**
 * Find and replace: the visitor's choices turned into one regular expression
 * for core/regex/run, which the page runs in a worker with a time limit.
 *
 * Plain searches are escaped, so "a.b" means a, dot, b. Plain replacements
 * escape $ too, so "$5" is five dollars rather than a missing group. Regex
 * mode passes both through, with ^ and $ meaning the start and end of a line.
 */
import { escapeRegex } from './regex-escape';

export interface SearchOptions {
  regex?: boolean;
  matchCase?: boolean;
  wholeWord?: boolean;
}

export interface BuiltSearch {
  pattern: string;
  flags: string;
  replacement: string;
}

/** An empty error means there is nothing to search for yet, which is not a mistake. */
export function buildSearch(find: string, replaceWith: string, opts: SearchOptions): BuiltSearch | { error: string } {
  if (find === '') return { error: '' };
  const i = opts.matchCase ? '' : 'i';
  if (opts.regex) {
    const pattern = opts.wholeWord ? `\\b(?:${find})\\b` : find;
    const flags = `gm${i}`;
    try {
      new RegExp(pattern, flags);
    } catch (err) {
      return { error: `This pattern is not a valid regular expression: ${err instanceof Error ? err.message : String(err)}` };
    }
    return { pattern, flags, replacement: replaceWith };
  }
  const literal = escapeRegex(find);
  // \b only knows ASCII letters, so "café" would never end at a word boundary; these do.
  const pattern = opts.wholeWord ? `(?<![\\p{L}\\p{M}\\p{N}_])${literal}(?![\\p{L}\\p{M}\\p{N}_])` : literal;
  return { pattern, flags: `gu${i}`, replacement: replaceWith.replace(/\$/g, '$$$$') };
}

/**
 * A repeat inside a repeated group, like (a+)+ or (\w*)*: the shape that can
 * take exponential time on text that almost matches. Only a warning; the time
 * limit on the worker is what actually protects the page.
 */
export function looksSlow(pattern: string): boolean {
  return /\((?:[^()\\]|\\.)*(?:[+*]|\{\d+,\d*\})(?:[^()\\]|\\.)*\)(?:[+*]|\{\d+,\d*\})/.test(pattern);
}
