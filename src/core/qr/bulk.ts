/**
 * Many QR codes at once: a list or a CSV in, a ZIP of codes out.
 *
 * The work is the single QR tool's, row by row: makeQr picks the error
 * correction from where the codes will be used, and qrSvg draws them. What
 * this adds is reading the rows, naming the files after a column the visitor
 * chooses, and failing one row at a time. A link too long for any QR code is
 * listed with its line number, and the other 499 codes still arrive.
 *
 * Runs in a worker (./bulk.worker): a thousand PNGs is seconds of drawing.
 */
import { parseCsv, detectDelimiter, checkSize } from '@core/csv/csv';
import { zip, uniqueNames } from '@core/archive/zip';
import { makeQr, qrSvg, type QrPurpose } from './encode';

/** One ZIP holds this many codes. A thousand PNGs near 1000 px is tens of MB, which a phone tab still holds. */
export const MAX_BULK = 1000;

/** PNG width in pixels, about: the single QR tool's size, enough for a 300 dpi print 8 cm across. */
const PNG_TARGET = 1000;

/** A file name longer than this trips some unzip tools and every Windows path limit sooner or later. */
const MAX_STEM = 80;

export type InputKind = 'lines' | 'csv';

export interface Columns {
  columns: string[];
  rows: { line: number; cells: string[] }[];
}

export function readColumns(text: string, kind: InputKind): Columns {
  checkSize(text);
  if (kind === 'lines') {
    const rows: Columns['rows'] = [];
    text.split(/\r?\n/).forEach((raw, i) => {
      const cell = raw.trim();
      if (cell) rows.push({ line: i + 1, cells: [cell] });
    });
    return { columns: ['Text'], rows };
  }
  const parsed = parseCsv(text, detectDelimiter(text));
  if (parsed.unclosed) {
    throw new Error(`Line ${parsed.unclosed.line} opens a quote that is never closed, so everything after it would be read as one cell. Close the quote and try again.`);
  }
  const all = parsed.rows.map((cells, i) => ({ line: parsed.lines[i]!, cells })).filter((r) => r.cells.some((c) => c.trim() !== ''));
  const [head, ...rows] = all;
  return { columns: (head?.cells ?? []).map((c, i) => c.trim() || `Column ${i + 1}`), rows };
}

/** A name a file system will take: path and reserved characters become dashes, no leading dots, not too long. */
export function fileStem(name: string): string {
  return name
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, '-')
    .trim()
    .replace(/^\.+/, '')
    .slice(0, MAX_STEM)
    .trim();
}

export interface Job {
  line: number;
  name: string;
  text: string;
}

export interface Plan {
  jobs: Job[];
  skipped: { line: number; reason: 'empty' }[];
}

export function planBulk(table: Columns, pick: { content: number; name: number | null }): Plan {
  const usable = table.rows.filter((r) => (r.cells[pick.content] ?? '').trim() !== '');
  if (usable.length > MAX_BULK) {
    throw new Error(`That is ${usable.length.toLocaleString('en')} codes. One ZIP here holds up to ${MAX_BULK.toLocaleString('en')}; split the list and run it in parts.`);
  }
  const width = Math.max(3, String(table.rows.at(-1)?.line ?? 0).length);
  const stems = usable.map((r) => {
    const given = pick.name === null ? '' : fileStem(r.cells[pick.name] ?? '');
    return given || `qr-${String(r.line).padStart(width, '0')}`;
  });
  const names = uniqueNames(stems);
  return {
    jobs: usable.map((r, i) => ({ line: r.line, name: names[i]!, text: r.cells[pick.content]!.trim() })),
    skipped: table.rows.filter((r) => (r.cells[pick.content] ?? '').trim() === '').map((r) => ({ line: r.line, reason: 'empty' as const })),
  };
}

export interface BulkRequest {
  jobs: Job[];
  purpose: QrPurpose;
  format: 'svg' | 'png';
}

export interface BulkResult {
  zip: Uint8Array;
  made: number;
  failed: { line: number; name: string; reason: string }[];
}

async function pngOf(modules: boolean[][]): Promise<Uint8Array> {
  const n = modules.length;
  const scale = Math.max(2, Math.round(PNG_TARGET / n));
  const canvas = new OffscreenCanvas(n * scale, n * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('This browser cannot draw PNG files in the background. Choose SVG instead.');
  // Black on white whatever the theme: scanners need dark modules on a light ground.
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#000000';
  modules.forEach((row, y) => row.forEach((dark, x) => dark && ctx.fillRect(x * scale, y * scale, scale, scale)));
  const blob = await canvas.convertToBlob({ type: 'image/png' });
  return new Uint8Array(await blob.arrayBuffer());
}

export async function buildBulk(req: BulkRequest): Promise<BulkResult> {
  const entries: { name: string; bytes: Uint8Array }[] = [];
  const failed: BulkResult['failed'] = [];
  const encoder = new TextEncoder();
  for (const job of req.jobs) {
    let modules: boolean[][];
    try {
      modules = makeQr(job.text, req.purpose).modules;
    } catch (err) {
      failed.push({ line: job.line, name: job.name, reason: err instanceof Error ? err.message : 'It could not be made into a QR code.' });
      continue;
    }
    const bytes = req.format === 'svg' ? encoder.encode(qrSvg(modules)) : await pngOf(modules);
    entries.push({ name: `${job.name}.${req.format}`, bytes });
  }
  return { zip: zip(entries), made: entries.length, failed };
}
