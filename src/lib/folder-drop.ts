/**
 * Files and whole folders from a drop or a picker, each with its path inside
 * what was given ("trip/photos/a.jpg"), for the tools that look at many files
 * at once (file sizes, duplicate files).
 *
 * Two non-standard but widely shipped browser features make folders work:
 * `webkitdirectory` on a file input (a folder picker) and
 * DataTransferItem.webkitGetAsEntry() (walking a dropped folder). Every current
 * desktop browser has both; some mobile browsers have neither, and then only
 * single files can be given. The page asks canPickFolder()/canDropFolder() and
 * says so instead of offering a folder button that does nothing.
 *
 * Nothing is read here but names and sizes; contents are read later, and only
 * by the tool that needs them.
 */

export interface Picked {
  file: File;
  path: string;
}

export interface Walked {
  picked: Picked[];
  /** More files were there than the limit allowed. */
  truncated: boolean;
  /** Files the browser listed but would not open (permissions, broken links). */
  unreadable: number;
}

/** Past this many files the lists stop being useful and the tab starts to strain. */
export const MAX_FILES = 200_000;

/** The parts of FileSystemEntry this needs, so it can be tested without a browser. */
export interface EntryLike {
  isFile: boolean;
  isDirectory: boolean;
  name: string;
  file?: (ok: (f: File) => void, fail: (e: unknown) => void) => void;
  createReader?: () => { readEntries: (ok: (entries: EntryLike[]) => void, fail: (e: unknown) => void) => void };
}

export function canPickFolder(): boolean {
  return typeof HTMLInputElement !== 'undefined' && 'webkitdirectory' in HTMLInputElement.prototype;
}

export function canDropFolder(): boolean {
  return typeof DataTransferItem !== 'undefined' && 'webkitGetAsEntry' in DataTransferItem.prototype;
}

/** From a file input: a folder picker fills webkitRelativePath, a plain picker does not. */
export function pickedFromFiles(files: ArrayLike<File>): Picked[] {
  return Array.from(files, (file) => ({ file, path: file.webkitRelativePath || file.name }));
}

export async function walkEntries(roots: readonly EntryLike[], limit = MAX_FILES): Promise<Walked> {
  const out: Walked = { picked: [], truncated: false, unreadable: 0 };
  const stack: { entry: EntryLike; path: string }[] = roots.map((entry) => ({ entry, path: entry.name }));
  while (stack.length) {
    const { entry, path } = stack.pop()!;
    if (entry.isFile && entry.file) {
      if (out.picked.length >= limit) {
        out.truncated = true;
        break;
      }
      const file = await new Promise<File | null>((ok) => entry.file!(ok, () => ok(null)));
      if (file) out.picked.push({ file, path });
      else out.unreadable++;
    } else if (entry.isDirectory && entry.createReader) {
      const reader = entry.createReader();
      // readEntries hands a folder over in batches (100 in Chrome) and signals the end with an empty one.
      for (;;) {
        const batch = await new Promise<EntryLike[]>((ok) => reader.readEntries(ok, () => ok([])));
        if (!batch.length) break;
        for (const child of batch) stack.push({ entry: child, path: `${path}/${child.name}` });
      }
    }
  }
  return out;
}

/**
 * Everything in a drop. The entries must be taken from the DataTransfer before
 * the first await: the browser empties it once the drop event returns.
 */
export function pickedFromDrop(dt: DataTransfer, limit = MAX_FILES): Promise<Walked> {
  const items = canDropFolder() ? Array.from(dt.items).filter((i) => i.kind === 'file') : [];
  const entries = items.map((i) => i.webkitGetAsEntry()).filter((e): e is FileSystemEntry => e !== null);
  if (!entries.length) {
    const picked = pickedFromFiles(dt.files);
    return Promise.resolve({ picked: picked.slice(0, limit), truncated: picked.length > limit, unreadable: 0 });
  }
  return walkEntries(entries as unknown as EntryLike[], limit);
}
