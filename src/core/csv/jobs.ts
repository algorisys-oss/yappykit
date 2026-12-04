/**
 * Every CSV tool's work as one message to one worker (csv.worker.ts).
 *
 * The page sends the text and options; the worker sends back finished outputs
 * or a sentence saying why not. A thrown error is turned into that sentence
 * here, because an exception inside a worker reaches the page as a bare
 * "Uncaught Error" with the message stripped in some browsers.
 */
import { convertDelimiter, type ConvertOptions } from './convert';
import { delimiterName, outName, type Delimiter } from './csv';
import { ALIGN_ROWS, formatCsv, type FormatOptions } from './format';
import { csvToJson, type JsonOptions } from './json';
import { mergeColumns, splitColumn, type MergeOptions, type SplitOptions } from './columns';
import { reportText, validateCsv } from './validate';

export type CsvJob = { text: string; /** The input file's name, or '' for pasted text. */ name: string } & (
  | { op: 'json'; options: JsonOptions }
  | { op: 'convert'; options: ConvertOptions }
  | { op: 'format'; options: FormatOptions }
  | { op: 'validate'; options: { delimiter: Delimiter | 'auto' } }
  | { op: 'merge'; options: MergeOptions }
  | { op: 'split'; options: SplitOptions }
);

export interface CsvOutput {
  label: string;
  text: string;
  /** Offered as a download under this name; none means copy only. */
  filename?: string;
  mime?: string;
}

export type CsvResult = { ok: true; outputs: CsvOutput[]; notes: string[] } | { ok: false; error: string };

const CSV_MIME = 'text/csv;charset=utf-8';
const EXT: Record<Delimiter, string> = { ',': 'csv', ';': 'csv', '\t': 'tsv', '|': 'txt' };
const cap = (s: string) => s[0]!.toUpperCase() + s.slice(1);

/** "people.csv" converted to semicolons is "people-semicolon.csv", so it never shadows the original. */
function convertedName(name: string, to: Delimiter): string {
  const ext = EXT[to];
  const same = name.toLowerCase().endsWith(`.${ext}`);
  return outName(name, ext, same ? `-${delimiterName(to)}` : '');
}

function run(job: CsvJob): CsvResult {
  switch (job.op) {
    case 'json': {
      const r = csvToJson(job.text, job.options);
      return { ok: true, outputs: [{ label: 'JSON', text: r.json, filename: outName(job.name, 'json'), mime: 'application/json' }], notes: r.notes };
    }
    case 'convert': {
      const r = convertDelimiter(job.text, job.options);
      const to = job.options.to;
      const mime = to === '\t' ? 'text/tab-separated-values;charset=utf-8' : to === '|' ? 'text/plain;charset=utf-8' : CSV_MIME;
      return { ok: true, outputs: [{ label: `${cap(delimiterName(to))}-separated`, text: r.text, filename: convertedName(job.name, to), mime }], notes: r.notes };
    }
    case 'format': {
      const r = formatCsv(job.text, job.options);
      return {
        ok: true,
        outputs: [
          { label: 'Formatted CSV', text: r.text, filename: outName(job.name, 'csv', '-formatted'), mime: CSV_MIME },
          { label: r.alignedRows < ALIGN_ROWS ? 'Aligned preview' : `Aligned preview (first ${ALIGN_ROWS} rows)`, text: r.aligned },
        ],
        notes: r.notes,
      };
    }
    case 'validate': {
      const v = validateCsv(job.text, job.options);
      return { ok: true, outputs: [{ label: 'Report', text: reportText(v), filename: outName(job.name, 'txt', '-report') }], notes: [v.summary] };
    }
    case 'merge': {
      const r = mergeColumns(job.text, job.options);
      return { ok: true, outputs: [{ label: 'Merged CSV', text: r.text, filename: outName(job.name, 'csv', '-merged'), mime: CSV_MIME }], notes: r.notes };
    }
    case 'split': {
      const r = splitColumn(job.text, job.options);
      return { ok: true, outputs: [{ label: 'Split CSV', text: r.text, filename: outName(job.name, 'csv', '-split'), mime: CSV_MIME }], notes: r.notes };
    }
  }
}

export function runCsvJob(job: CsvJob): CsvResult {
  try {
    return run(job);
  } catch (err) {
    return { ok: false, error: err instanceof Error && err.message ? err.message : 'This text could not be read as CSV.' };
  }
}
