/**
 * Everything the Markdown tools ask of the Markdown worker, as one pure
 * function so it can be tested without a worker.
 *
 * marked is fast on ordinary documents and very slow on a few short hostile
 * ones (thousands of unclosed "*a" take seconds), and the link patterns can
 * be quadratic on unclosed brackets. So all of it runs in a worker with a
 * time limit (see ./runner); this cap is for the page, so a result box never
 * holds more than a browser can comfortably show.
 */
import { markdownHtml } from './html';
import { autoToc, type AutoTocOptions } from './toc-auto';
import { formatMarkdown, type FormatOptions } from './format';
import { markdownText } from './text';
import { extractMarkdownLinks, type MarkdownLink } from '../text/extract';
import { diffLines, type DiffLine } from '../text/diff';

export const MAX_MARKDOWN_CHARS = 1_000_000;

export type DiffMode = 'source' | 'wording';

export type MarkdownJob =
  | { op: 'html'; md: string }
  | { op: 'toc'; md: string; opts: AutoTocOptions }
  | { op: 'links'; md: string }
  | { op: 'format'; md: string; opts: FormatOptions }
  | { op: 'diff'; a: string; b: string; mode: DiffMode; ignoreCase: boolean };

export interface JobValues {
  html: string;
  toc: string;
  links: MarkdownLink[];
  format: string;
  diff: DiffLine[];
}

export type JobResult<T> = { ok: true; value: T } | { ok: false; error: string };

const n = (x: number) => x.toLocaleString('en');

function work(job: MarkdownJob): JobValues[MarkdownJob['op']] {
  switch (job.op) {
    case 'html':
      return markdownHtml(job.md);
    case 'toc':
      return autoToc(job.md, job.opts);
    case 'links':
      return extractMarkdownLinks(job.md);
    case 'format':
      return formatMarkdown(job.md, job.opts);
    case 'diff': {
      const read = job.mode === 'wording' ? markdownText : (s: string) => s;
      return diffLines(read(job.a), read(job.b), { ignoreCase: job.ignoreCase });
    }
  }
}

export function runJob<J extends MarkdownJob>(job: J): JobResult<JobValues[J['op']]> {
  const size = job.op === 'diff' ? job.a.length + job.b.length : job.md.length;
  if (size > MAX_MARKDOWN_CHARS) {
    return {
      ok: false,
      error: `That is ${n(size)} characters. This tool takes up to ${n(MAX_MARKDOWN_CHARS)} at a time: split the document and run it in parts.`,
    };
  }
  try {
    return { ok: true, value: work(job) as JobValues[J['op']] };
  } catch (err) {
    // The parser recurses once per level of nesting; thousands of ">" run it out of stack.
    if (err instanceof RangeError) {
      return { ok: false, error: 'This Markdown is nested too deeply to read. Flatten the deepest quotes or lists and try again.' };
    }
    return { ok: false, error: err instanceof Error && err.message ? err.message : 'This Markdown could not be read.' };
  }
}
