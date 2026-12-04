/// <reference lib="webworker" />
import { searchBlob } from './hexview';

/**
 * Searches a file off the main thread. The File is passed by reference (it is
 * structured-cloneable without copying its bytes), and read here a slice at a
 * time. Stopping a search is terminating this worker.
 */
self.onmessage = async (e: MessageEvent<{ file: Blob; needle: Uint8Array; start: number }>) => {
  const { file, needle, start } = e.data;
  try {
    const hit = await searchBlob(file, needle, start, {
      onProgress: (fraction) => self.postMessage({ type: 'progress', fraction }),
    });
    self.postMessage({ type: 'done', hit });
  } catch (err) {
    self.postMessage({ type: 'error', message: err instanceof Error ? err.message : String(err) });
  }
};
