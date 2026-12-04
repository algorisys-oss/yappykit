import type { FileEntry } from './sizes';

/**
 * Finding identical files in two passes.
 *
 * Two files can only be identical if they are the same size, and sizes cost
 * nothing to read, so the first pass keeps just the files that share a size
 * with another. Only those are hashed (SHA-256, in a worker), and the second
 * pass groups them by size and hash. In a typical photo folder most sizes are
 * unique, so most files are never read at all.
 *
 * Empty files are all identical to each other and waste no space, so they are
 * counted and set aside rather than reported as one huge group.
 */

export interface SizeCandidates<T extends FileEntry> {
  /** Files sharing a size with at least one other, grouped by size. */
  groups: T[][];
  /** Zero-byte files, set aside. */
  empty: number;
  toHash: number;
  bytesToHash: number;
}

export function sizeCandidates<T extends FileEntry>(entries: readonly T[]): SizeCandidates<T> {
  const bySize = new Map<number, T[]>();
  let empty = 0;
  for (const e of entries) {
    if (e.size === 0) {
      empty++;
      continue;
    }
    const g = bySize.get(e.size);
    if (g) g.push(e);
    else bySize.set(e.size, [e]);
  }
  const groups = [...bySize.values()].filter((g) => g.length > 1);
  return {
    groups,
    empty,
    toHash: groups.reduce((n, g) => n + g.length, 0),
    bytesToHash: groups.reduce((n, g) => n + g.length * g[0]!.size, 0),
  };
}

export interface DuplicateGroup<T> {
  size: number;
  hash: string;
  /** Sorted by path, so the list reads the same every run. */
  files: T[];
  /** Bytes freed by keeping one copy. */
  wasted: number;
}

export interface Duplicates<T> {
  groups: DuplicateGroup<T>[];
  /** Copies beyond the first, across all groups. */
  extraCopies: number;
  wasted: number;
}

export function duplicateGroups<T extends FileEntry & { hash: string }>(hashed: readonly T[]): Duplicates<T> {
  const byKey = new Map<string, T[]>();
  for (const e of hashed) {
    const key = `${e.size}:${e.hash}`;
    const g = byKey.get(key);
    if (g) g.push(e);
    else byKey.set(key, [e]);
  }
  const groups = [...byKey.values()]
    .filter((g) => g.length > 1)
    .map((files) => ({
      size: files[0]!.size,
      hash: files[0]!.hash,
      files: files.sort((a, b) => a.path.localeCompare(b.path)),
      wasted: files[0]!.size * (files.length - 1),
    }))
    .sort((a, b) => b.wasted - a.wasted || a.files[0]!.path.localeCompare(b.files[0]!.path));
  return {
    groups,
    extraCopies: groups.reduce((n, g) => n + g.files.length - 1, 0),
    wasted: groups.reduce((n, g) => n + g.wasted, 0),
  };
}
