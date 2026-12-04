/**
 * Where the space goes in a set of files: totals, totals per extension, the
 * biggest files, and the folder tree with each folder's recursive count and size.
 *
 * Works on paths and sizes only. Nothing here reads a file's contents, so even
 * a folder of a hundred thousand files is summed in a blink.
 */

export interface FileEntry {
  /** Slash-separated path inside what was dropped, e.g. "trip/photos/a.jpg". */
  path: string;
  size: number;
}

export interface TypeTotal {
  /** Lower case, no dot; '' for a file with no extension. */
  ext: string;
  files: number;
  bytes: number;
  /** Fraction of all bytes, 0 to 1. */
  share: number;
}

export interface Summary {
  files: number;
  bytes: number;
  byType: TypeTotal[];
  largest: FileEntry[];
}

export interface FolderNode {
  name: string;
  path: string;
  /** Recursive: every file at any depth below. */
  files: number;
  bytes: number;
  folders: FolderNode[];
  /** Files directly in this folder. */
  items: FileEntry[];
}

const baseName = (path: string) => path.slice(path.lastIndexOf('/') + 1);

/** A dotfile such as .gitignore names itself; it has no extension. */
export function extensionOf(path: string): string {
  const name = baseName(path);
  const dot = name.lastIndexOf('.');
  return dot <= 0 ? '' : name.slice(dot + 1).toLowerCase();
}

const bySize = (a: FileEntry, b: FileEntry) => b.size - a.size || a.path.localeCompare(b.path);

export function summarize(entries: readonly FileEntry[], top = 20): Summary {
  let bytes = 0;
  const types = new Map<string, { files: number; bytes: number }>();
  for (const e of entries) {
    bytes += e.size;
    const ext = extensionOf(e.path);
    const t = types.get(ext) ?? { files: 0, bytes: 0 };
    t.files++;
    t.bytes += e.size;
    types.set(ext, t);
  }
  const byType = [...types]
    .map(([ext, t]) => ({ ext, ...t, share: bytes ? t.bytes / bytes : 0 }))
    .sort((a, b) => b.bytes - a.bytes || b.files - a.files || a.ext.localeCompare(b.ext));
  return { files: entries.length, bytes, byType, largest: [...entries].sort(bySize).slice(0, top) };
}

export function buildTree(entries: readonly FileEntry[]): FolderNode {
  const root: FolderNode = { name: '', path: '', files: 0, bytes: 0, folders: [], items: [] };
  const index = new Map<string, FolderNode>([['', root]]);
  for (const e of entries) {
    const parts = e.path.split('/');
    let node = root;
    node.files++;
    node.bytes += e.size;
    for (let i = 0; i < parts.length - 1; i++) {
      const path = parts.slice(0, i + 1).join('/');
      let next = index.get(path);
      if (!next) {
        next = { name: parts[i]!, path, files: 0, bytes: 0, folders: [], items: [] };
        index.set(path, next);
        node.folders.push(next);
      }
      next.files++;
      next.bytes += e.size;
      node = next;
    }
    node.items.push(e);
  }
  const order = (n: FolderNode) => {
    n.folders.sort((a, b) => b.bytes - a.bytes || a.name.localeCompare(b.name));
    n.items.sort(bySize);
    n.folders.forEach(order);
  };
  order(root);
  return root;
}

/** 1024-based, labelled KB/MB/GB, as Windows Explorer and the other file tools here show sizes. */
export function formatBytes(n: number): string {
  if (n < 1024) return `${n.toLocaleString('en')} B`;
  if (n < 1024 ** 2) return `${(n / 1024).toFixed(1)} KB`;
  if (n < 1024 ** 3) return `${(n / 1024 ** 2).toFixed(1)} MB`;
  return `${(n / 1024 ** 3).toFixed(2)} GB`;
}
