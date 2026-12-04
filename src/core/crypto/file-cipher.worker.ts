import { FileCipherError, decryptBlob, decryptedName, encryptBlob, encryptedName } from './file-cipher';

/** Encrypts or decrypts one file off the main thread. Out: progress, then done or error. */

export type FileCipherRequest = { mode: 'encrypt' | 'decrypt'; file: File; password: string };
export type FileCipherMessage =
  | { type: 'progress'; fraction: number }
  | { type: 'done'; blob: Blob; name: string }
  | { type: 'error'; message: string };

const post = (m: FileCipherMessage) => (self as unknown as { postMessage(m: FileCipherMessage): void }).postMessage(m);

self.onmessage = async (e: MessageEvent<FileCipherRequest>) => {
  const { mode, file, password } = e.data;
  let last = -1;
  const progress = (fraction: number) => {
    // A message per chunk would flood the page on a fast disk.
    if (fraction === 1 || fraction - last >= 0.01) {
      last = fraction;
      post({ type: 'progress', fraction });
    }
  };
  try {
    if (mode === 'encrypt') {
      post({ type: 'done', blob: await encryptBlob(file, password, { onProgress: progress }), name: encryptedName(file.name) });
    } else {
      const blob = await decryptBlob(file, password, progress);
      const head = new Uint8Array(await blob.slice(0, 64).arrayBuffer());
      post({ type: 'done', blob, name: decryptedName(file.name, head) });
    }
  } catch (err) {
    post({
      type: 'error',
      message:
        err instanceof FileCipherError
          ? err.message
          : err instanceof RangeError
            ? 'This file is too big for this browser’s memory. Try a smaller file, or a desktop tool such as 7-Zip or age.'
            : 'The file could not be read. It may have been moved or deleted since you picked it.',
    });
  }
};
