import { onCleanup } from 'solid-js';
import type { SessionReply, SessionRequest } from '@core/tabular/session';

/**
 * The CSV tools' one way into their worker (core/tabular/session).
 *
 * The worker holds the parsed table for as long as the page is open, so it is
 * not replaced on each job the way the Markdown worker is: replacing it would
 * throw the table away. Replies arrive in the order requests were sent.
 */

/** What a CSV tool says in a browser without workers. */
export const NO_WORKERS =
  'This browser cannot run background workers. This tool reads the file in one, so a large table does not ' +
  'freeze the page. A current Chrome, Firefox, Safari or Edge has workers.';

const CRASHED =
  'The browser stopped the worker that held the table, most often because it ran out of memory. ' +
  'Open the file again; if it keeps happening, split it into smaller files.';

export function useTableSession() {
  let worker: Worker | null = null;
  let nextId = 0;
  const pending = new Map<number, (r: SessionReply) => void>();

  function fail(error: string) {
    for (const resolve of pending.values()) resolve({ ok: false, error });
    pending.clear();
  }

  function ensure(): Worker {
    if (worker) return worker;
    const w = new Worker(new URL('../core/tabular/table.worker.ts', import.meta.url), { type: 'module' });
    w.onmessage = (e: MessageEvent<{ id: number; reply: SessionReply }>) => {
      const resolve = pending.get(e.data.id);
      pending.delete(e.data.id);
      resolve?.(e.data.reply);
    };
    w.onerror = () => {
      w.terminate();
      worker = null;
      fail(CRASHED);
    };
    worker = w;
    return w;
  }

  onCleanup(() => {
    worker?.terminate();
    worker = null;
    pending.clear();
  });

  return {
    request(req: SessionRequest): Promise<SessionReply> {
      const id = ++nextId;
      return new Promise((resolve) => {
        pending.set(id, resolve);
        // The file's bytes are moved, not copied: the page has no further use for them.
        ensure().postMessage({ id, req }, req.type === 'load' ? [req.bytes] : []);
      });
    },
  };
}

export type TableSession = ReturnType<typeof useTableSession>;

/** Saves text as a file through a temporary link. */
export function downloadText(name: string, text: string, type = 'text/csv;charset=utf-8') {
  downloadBlob(name, new Blob([text], { type }));
}

export function downloadBlob(name: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
