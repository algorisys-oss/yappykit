import { sanitizeHar, HarError, type HarFinding, type HarOptions } from './sanitize';

/** Sanitizes one HAR file off the main thread: a HAR can run to hundreds of MB. */

export type HarSanitizeRequest = { file: Blob } & HarOptions;
export type HarSanitizeMessage =
  | { type: 'done'; blob: Blob; found: HarFinding[]; total: number; entries: number }
  | { type: 'error'; message: string };

const post = (m: HarSanitizeMessage) => (self as unknown as { postMessage(m: HarSanitizeMessage): void }).postMessage(m);

self.onmessage = async (e: MessageEvent<HarSanitizeRequest>) => {
  try {
    const { file, rules, values } = e.data;
    const r = sanitizeHar(await file.text(), { rules, values });
    post({ type: 'done', blob: new Blob([r.text], { type: 'application/json' }), found: r.found, total: r.total, entries: r.entries });
  } catch (err) {
    post({
      type: 'error',
      message:
        err instanceof HarError
          ? err.message
          : err instanceof RangeError
            ? 'This HAR is too big for this browser’s memory. Record a shorter session, or filter the Network tab before you export.'
            : 'The file could not be read. It may have been moved or deleted since you picked it.',
    });
  }
};
