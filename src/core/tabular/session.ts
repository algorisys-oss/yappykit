/**
 * What the CSV tools' worker does, as plain code that can be tested without a
 * worker (./table.worker.ts only forwards messages here).
 *
 * The parsed table lives in the worker, not on the page. A large file is read
 * once, and each job sends back only its answer and the first rows to show,
 * so the page never holds or copies the whole table.
 *
 * Three tables are kept: the file as read (original), the table the tools
 * work on (current), and the last transform's output (result). A transform
 * never changes current by itself: the page shows its result and the visitor
 * downloads it or, in CSV Studio, applies it with commit.
 */
import { gridCsv, readGrid, type Grid } from './grid';
import { profileGrid, type GridProfile } from './profile';
import { fixMissing, missingReport, type MissingAction, type MissingReport } from './missing';
import { findDuplicates, type DedupeOptions, type DedupeResult } from './dedupe';
import { filterGrid, sortGrid, type Condition, type SortKey } from './sort-filter';
import { tidyGrid, type TidyOptions, type TidyResult } from './tidy';
import { buildSeries, type Series, type SeriesSpec } from './chart';

/** Past this a browser tab runs short of memory holding the table as strings. */
export const MAX_FILE_BYTES = 200 * 1024 * 1024;
export const PREVIEW_ROWS = 100;

export type TableJob =
  | { op: 'profile' }
  | { op: 'missing' }
  | { op: 'fix-missing'; action: MissingAction }
  | { op: 'dedupe'; opts: DedupeOptions }
  | { op: 'sort-filter'; sort: SortKey[]; filters: Condition[]; match: 'all' | 'any' }
  | { op: 'tidy'; opts: TidyOptions }
  | { op: 'chart'; spec: SeriesSpec };

export type JobValue =
  | { op: 'profile'; profile: GridProfile }
  | { op: 'missing'; report: MissingReport }
  | { op: 'fix-missing'; changed: number }
  | { op: 'dedupe'; removed: number; groups: DedupeResult['groups'] }
  | { op: 'sort-filter'; kept: number; total: number }
  | { op: 'tidy'; changedCells: number; removedRows: number; removedColumns: string[]; renamed: TidyResult['renamed'] }
  | { op: 'chart'; series: Series };

export interface View {
  headers: string[];
  rowCount: number;
  rows: string[][];
}

export type SessionRequest =
  | { type: 'load'; name: string; bytes: ArrayBuffer }
  | { type: 'job'; job: TableJob }
  | { type: 'commit' }
  | { type: 'reset' }
  | { type: 'csv'; which: 'current' | 'result' };

export type SessionReply =
  | { ok: true; type: 'view'; view: View; skippedSheets?: string[] }
  | { ok: true; type: 'job'; value: JobValue; view?: View }
  | { ok: true; type: 'csv'; csv: string }
  | { ok: false; error: string };

const view = (g: Grid): View => ({ headers: g.headers, rowCount: g.rows.length, rows: g.rows.slice(0, PREVIEW_ROWS) });
const mb = (n: number) => `${Math.round(n / 1024 / 1024)} MB`;

export function createSession() {
  let original: Grid | null = null;
  let current: Grid | null = null;
  let result: Grid | null = null;

  /** Runs a job on current; transforms set result and return its preview. */
  function run(g: Grid, job: TableJob): { value: JobValue; out?: Grid } {
    switch (job.op) {
      case 'profile':
        return { value: { op: 'profile', profile: profileGrid(g) } };
      case 'missing':
        return { value: { op: 'missing', report: missingReport(g) } };
      case 'chart':
        return { value: { op: 'chart', series: buildSeries(g, job.spec) } };
      case 'fix-missing': {
        const r = fixMissing(g, job.action);
        return { value: { op: 'fix-missing', changed: r.changed }, out: r.grid };
      }
      case 'dedupe': {
        const r = findDuplicates(g, job.opts);
        return { value: { op: 'dedupe', removed: r.removed, groups: r.groups }, out: r.grid };
      }
      case 'sort-filter': {
        const out = sortGrid(filterGrid(g, job.filters, job.match), job.sort);
        return { value: { op: 'sort-filter', kept: out.rows.length, total: g.rows.length }, out };
      }
      case 'tidy': {
        const { grid, ...rest } = tidyGrid(g, job.opts);
        return { value: { op: 'tidy', ...rest }, out: grid };
      }
    }
  }

  async function handle(req: SessionRequest): Promise<SessionReply> {
    try {
      if (req.type === 'load') {
        if (req.bytes.byteLength > MAX_FILE_BYTES) {
          return {
            ok: false,
            error: `This file is ${mb(req.bytes.byteLength)}. The limit is ${mb(MAX_FILE_BYTES)}, because the whole table is held in this tab's memory. Split the file and work on each part.`,
          };
        }
        const g = await readGrid(req.bytes, req.name);
        if (!g.headers.length) return { ok: false, error: 'This file has no rows to read. Check that it is a CSV, TSV or Excel file with a header row.' };
        const grid = { headers: g.headers, rows: g.rows };
        original = current = grid;
        result = null;
        return { ok: true, type: 'view', view: view(grid), skippedSheets: g.skippedSheets?.length ? g.skippedSheets : undefined };
      }
      if (!current || !original) return { ok: false, error: 'Open a file first.' };
      switch (req.type) {
        case 'job': {
          const { value, out } = run(current, req.job);
          if (out) result = out;
          return { ok: true, type: 'job', value, view: out ? view(out) : undefined };
        }
        case 'commit':
          if (result) current = result;
          result = null;
          return { ok: true, type: 'view', view: view(current) };
        case 'reset':
          current = original;
          result = null;
          return { ok: true, type: 'view', view: view(current) };
        case 'csv':
          return { ok: true, type: 'csv', csv: gridCsv(req.which === 'result' && result ? result : current) };
      }
    } catch (e) {
      return { ok: false, error: e instanceof Error ? e.message : 'The file could not be read.' };
    }
  }

  return { handle };
}
