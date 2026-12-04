import { hashBlob } from './file-hash';
import type { HashAlgorithm } from './hash';

/** Hashes one file off the main thread. In: { file, algorithms }. Out: progress, then done or error. */

export type FileHashRequest = { file: Blob; algorithms: HashAlgorithm[] };
export type FileHashMessage =
  | { type: 'progress'; fraction: number }
  | { type: 'done'; results: Partial<Record<HashAlgorithm, string>> }
  | { type: 'error'; message: string };

const post = (m: FileHashMessage) => (self as unknown as { postMessage(m: FileHashMessage): void }).postMessage(m);

self.onmessage = async (e: MessageEvent<FileHashRequest>) => {
  try {
    let last = 0;
    const results = await hashBlob(e.data.file, e.data.algorithms, (fraction) => {
      // A message per chunk would flood the page on a fast disk.
      if (fraction === 1 || fraction - last >= 0.01) {
        last = fraction;
        post({ type: 'progress', fraction });
      }
    });
    post({ type: 'done', results });
  } catch (err) {
    const tooBig = err instanceof RangeError;
    post({
      type: 'error',
      message: tooBig
        ? 'This file is too big to hash in this browser’s memory. Try a smaller file, or use sha256sum on your computer.'
        : 'The file could not be read. It may have been moved or deleted since you picked it.',
    });
  }
};
