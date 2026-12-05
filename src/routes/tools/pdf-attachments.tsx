import { For, Show } from 'solid-js';
import PdfInspectTool, { downloadBytes, openReport } from '../../components/PdfInspectTool';
import { Preview } from '../previews/pdf-attachments';
import { formatBytes, safeFileName } from '@core/pdf/inspect/format';
import type { PdfReport } from '@core/pdf/inspect/inspect';
import copy from '../../catalogue/pdf-attachments/copy';

/**
 * PDF Attachments (English only; see src/catalogue). Files carried inside a
 * PDF, from the document's attachment list and from attachment annotations on
 * pages. The names come from whoever made the PDF, so they are only ever shown
 * as text, and the saved name is cleaned (core/pdf/inspect/format safeFileName).
 * A file is handed over as plain bytes and never opened by this page.
 */

const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString('en')} ${n === 1 ? one : many}`;

export default function Tool() {
  return (
    <PdfInspectTool<PdfReport> tool="pdf-attachments" copy={copy} preview={Preview} run={(f, s) => openReport(f, s)}>
      {(r) => (
        <Show
          when={r.attachments.length > 0}
          fallback={
            <p class="rounded border border-border bg-surface p-3 text-sm text-fg" role="status">
              This PDF has no attachments. Neither its attachment list nor any page carries an embedded file.
            </p>
          }
        >
          <div class="space-y-4">
            <p class="text-lg font-semibold text-fg" role="status">
              {plural(r.attachments.length, 'attachment')}
            </p>
            <p class="rounded border border-warning bg-warning-soft p-3 text-sm text-fg">
              An attachment can be any kind of file, a program included. Its name and description were written by whoever made
              the PDF. Save only what you expect, and scan it before you open it.
            </p>
            <ul class="space-y-3">
              <For each={r.attachments}>
                {(a) => (
                  <li class="rounded border border-border p-3">
                    <p class="font-medium text-fg [overflow-wrap:anywhere]">{a.name || '(no name)'}</p>
                    <Show when={a.description}>
                      <p class="mt-1 text-sm text-fg [overflow-wrap:anywhere]">{a.description}</p>
                    </Show>
                    <p class="mt-1 text-xs text-muted">
                      {formatBytes(a.size)} · {a.source === 'embedded' ? 'In the document’s attachment list' : `Attached to page ${a.page}`}
                    </p>
                    <Show
                      when={a.data}
                      fallback={
                        <p class="mt-2 text-sm text-muted">
                          This file is stored with a compression this tool cannot undo, so it cannot be saved from here.
                        </p>
                      }
                    >
                      {(data) => (
                        <button
                          type="button"
                          aria-label={`Download ${safeFileName(a.name)}`}
                          class="mt-2 inline-flex min-h-11 items-center rounded bg-accent px-4 text-sm font-medium text-accent-fg"
                          onClick={() => downloadBytes(data(), safeFileName(a.name), 'application/octet-stream')}
                        >
                          Download
                        </button>
                      )}
                    </Show>
                  </li>
                )}
              </For>
            </ul>
          </div>
        </Show>
      )}
    </PdfInspectTool>
  );
}
