/**
 * Are two files byte for byte the same, and if not, where do they first differ?
 *
 * Both files are read side by side a chunk at a time, so two large files are
 * never held in memory whole, and the read stops at the first difference.
 * Newlines are counted on the way, so for a text file the offset also comes
 * with a line number a person can find in an editor.
 */

export interface Comparison {
  identical: boolean;
  sizeA: number;
  sizeB: number;
  /** Offset of the first byte that differs, counted from 0; null when identical. */
  firstDiff: number | null;
  /** The byte at firstDiff in each file; null where that file has already ended. */
  byteA: number | null;
  byteB: number | null;
  /** 1-based line of firstDiff, counting \n bytes before it. */
  line: number | null;
}

const NEWLINE = 0x0a;

export async function compareBlobs(
  a: Blob,
  b: Blob,
  onProgress?: (fraction: number) => void,
  chunk = 1024 * 1024,
): Promise<Comparison> {
  const shorter = Math.min(a.size, b.size);
  let newlines = 0;
  for (let at = 0; at < shorter; at += chunk) {
    const end = Math.min(at + chunk, shorter);
    const [x, y] = await Promise.all([a.slice(at, end).arrayBuffer(), b.slice(at, end).arrayBuffer()]);
    const ca = new Uint8Array(x);
    const cb = new Uint8Array(y);
    for (let i = 0; i < ca.length; i++) {
      if (ca[i] !== cb[i]) {
        onProgress?.(1);
        return { identical: false, sizeA: a.size, sizeB: b.size, firstDiff: at + i, byteA: ca[i]!, byteB: cb[i]!, line: newlines + 1 };
      }
      if (ca[i] === NEWLINE) newlines++;
    }
    onProgress?.(end / shorter);
  }
  onProgress?.(1);
  if (a.size === b.size) {
    return { identical: true, sizeA: a.size, sizeB: b.size, firstDiff: null, byteA: null, byteB: null, line: null };
  }
  // One file is the other with more on the end: they differ where the shorter one stops.
  const longer = a.size > b.size ? a : b;
  const next = new Uint8Array(await longer.slice(shorter, shorter + 1).arrayBuffer())[0]!;
  return {
    identical: false,
    sizeA: a.size,
    sizeB: b.size,
    firstDiff: shorter,
    byteA: a === longer ? next : null,
    byteB: b === longer ? next : null,
    line: newlines + 1,
  };
}

/**
 * Whether a file's first bytes read as UTF-8 text, so a line-by-line diff
 * would mean something. A NUL byte almost never appears in text and almost
 * always appears early in a binary format, which is the same test git uses.
 */
export function looksLikeText(head: Uint8Array): boolean {
  if (head.length === 0 || head.includes(0)) return false;
  try {
    // stream: true lets a sample that ends mid-character pass.
    new TextDecoder('utf-8', { fatal: true }).decode(head, { stream: true });
    return true;
  } catch {
    return false;
  }
}
