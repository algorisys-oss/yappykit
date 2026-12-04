/**
 * Turning a pile of picked or dropped files into one ZIP.
 *
 * The archive itself is written by ./zip, the store-only writer the batch
 * tools already use: no compression, fixed 1980 timestamps. This module adds
 * what a general ZIP creator needs on top: folder paths that are safe to write
 * (a dropped folder keeps its structure, and no name may climb out with ..),
 * unique names, and limits stated before the work starts rather than after the
 * tab runs out of memory.
 */
import { zip, uniqueNames } from './zip';

/**
 * Every input byte and every output byte sit in memory at once, so a 500 MB
 * batch needs about 1 GB of the tab. Past that, phones and many laptops kill it.
 */
export const ZIP_CREATE_LIMIT = 500 * 1024 * 1024;
/** The entry count is a 16-bit field outside ZIP64, which ./zip does not write. */
export const MAX_ZIP_ENTRIES = 65_535;

/** Relative, forward-slashed, root and .. removed, made unique. */
export function archivePaths(paths: readonly string[]): string[] {
  const clean = paths.map((p) => {
    const parts = p
      .replace(/\\/g, '/')
      .replace(/^[A-Za-z]:/, '')
      .split('/')
      .filter((s) => s !== '' && s !== '.' && s !== '..');
    return parts.length ? parts.join('/') : 'file';
  });
  return uniqueNames(clean);
}

/** Why this batch cannot be zipped here, or null when it can. */
export function checkBatch(files: readonly { size: number }[]): string | null {
  if (files.length === 0) return 'Add at least one file first.';
  if (files.length > MAX_ZIP_ENTRIES) {
    return `That is ${files.length.toLocaleString('en')} files. A ZIP made here holds up to 65,535; split the folder into smaller batches.`;
  }
  const total = files.reduce((n, f) => n + f.size, 0);
  if (total > ZIP_CREATE_LIMIT) {
    const mb = Math.round(total / 1024 / 1024).toLocaleString('en');
    return `That is ${mb} MB of files. This tool zips up to 500 MB at a time, because the files and the archive both have to fit in this tab’s memory. Split them into smaller batches.`;
  }
  return null;
}

/** A download name: the shared top folder, the single file's stem, or archive.zip. */
export function archiveName(paths: readonly string[]): string {
  if (paths.length === 1 && !paths[0]!.includes('/')) {
    const p = paths[0]!;
    const dot = p.lastIndexOf('.');
    return `${dot > 0 ? p.slice(0, dot) : p}.zip`;
  }
  const tops = new Set(paths.map((p) => (p.includes('/') ? p.slice(0, p.indexOf('/')) : '')));
  const [top] = tops;
  return tops.size === 1 && top ? `${top}.zip` : 'archive.zip';
}

export interface ZipItem {
  path: string;
  file: Blob;
}

/** Read every file and write the archive. Runs in a worker; the fallback runs it on the page. */
export async function buildZip(items: readonly ZipItem[]): Promise<Uint8Array> {
  const names = archivePaths(items.map((i) => i.path));
  const entries = [];
  for (let i = 0; i < items.length; i++) {
    entries.push({ name: names[i]!, bytes: new Uint8Array(await items[i]!.file.arrayBuffer()) });
  }
  return zip(entries);
}
