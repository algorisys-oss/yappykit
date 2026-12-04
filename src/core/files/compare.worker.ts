import { hashBlob } from '../crypto/file-hash';
import { compareBlobs, looksLikeText, type Comparison } from './compare';

/**
 * Compares two files off the main thread, then hashes each. The byte compare
 * comes first because it is the answer; the SHA-256s are the proof a person
 * can paste elsewhere. Out: progress, then done or error.
 */

export type FileCompareRequest = { a: File; b: File };
export type FileCompareMessage =
  | { type: 'progress'; fraction: number }
  /** A hash is null when its file was too big for this browser's memory; the compare still stands. */
  | { type: 'done'; comparison: Comparison; hashA: string | null; hashB: string | null; text: boolean }
  | { type: 'error'; message: string };

const post = (m: FileCompareMessage) => (self as unknown as { postMessage(m: FileCompareMessage): void }).postMessage(m);

self.onmessage = async (e: MessageEvent<FileCompareRequest>) => {
  const { a, b } = e.data;
  // Three passes of unequal cost; weight each by the bytes it reads.
  const total = Math.min(a.size, b.size) + a.size + b.size || 1;
  let last = -1;
  const report = (base: number, span: number) => (f: number) => {
    const fraction = (base + f * span) / total;
    if (fraction - last >= 0.01 || fraction === 1) {
      last = fraction;
      post({ type: 'progress', fraction });
    }
  };
  try {
    const comparison = await compareBlobs(a, b, report(0, Math.min(a.size, b.size)));
    const shorter = Math.min(a.size, b.size);
    const hash = (f: File, base: number) =>
      hashBlob(f, ['SHA-256'], report(base, f.size)).then(
        (r) => r['SHA-256']!,
        (err: unknown) => {
          // SHA-256 needs the whole file in memory (see file-hash.ts); the byte compare did not.
          if (err instanceof RangeError) return null;
          throw err;
        },
      );
    const hashA = await hash(a, shorter);
    const hashB = await hash(b, shorter + a.size);
    const head = async (f: File) => new Uint8Array(await f.slice(0, 8192).arrayBuffer());
    const text = looksLikeText(await head(a)) && looksLikeText(await head(b));
    post({ type: 'done', comparison, hashA, hashB, text });
  } catch {
    post({
      type: 'error',
      message: 'A file could not be read. It may have been moved or deleted since you picked it.',
    });
  }
};
