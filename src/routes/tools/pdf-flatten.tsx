import { Show } from 'solid-js';
import PdfInspectTool, { downloadBytes, outName, runInspectJob } from '../../components/PdfInspectTool';
import { Preview } from '../previews/pdf-flatten';
import type { InspectReply } from '@core/pdf/inspect/protocol';
import copy from '../../catalogue/pdf-flatten/copy';

/**
 * PDF Flatten (English only; see src/catalogue). pdf-lib's form.flatten(), in
 * a worker: each field's appearance is drawn into its page and the field is
 * removed. Picking the file is the action; a file with no fields gets an
 * answer and no pointless copy.
 */

type Flattened = Extract<InspectReply, { job: 'flatten' }>;

const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString('en')} ${n === 1 ? one : many}`;

async function flatten(file: File, signal: AbortSignal): Promise<Flattened> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const reply = await runInspectJob({ job: 'flatten', bytes }, signal);
  if (reply.job !== 'flatten') throw new Error('Unexpected reply');
  return reply;
}

export default function Tool() {
  return (
    <PdfInspectTool<Flattened> tool="pdf-flatten" copy={copy} preview={Preview} run={flatten} busyText="Flattening the form…"
      failedText="This form could not be flattened. One of its fields has an appearance pdf-lib cannot draw, or text in a character Helvetica cannot write. The original file is unchanged."
    >
      {(f, file) => (
        <Show
          when={f.bytes}
          fallback={
            <p class="rounded border border-border bg-surface p-3 text-sm text-fg" role="status">
              This PDF has no form fields. There is nothing to flatten.
            </p>
          }
        >
          {(bytes) => (
            <div class="space-y-4">
              <div class="rounded border border-success bg-success-soft p-4" role="status">
                <p class="text-lg font-semibold text-fg">Flattened {plural(f.fields, 'field')}</p>
                <p class="mt-1 text-sm text-fg">
                  The values are now part of the page drawing. Nobody can edit them in a PDF viewer, and the file is no longer
                  a fillable form.
                </p>
                <button
                  type="button"
                  class="mt-3 inline-flex min-h-11 items-center rounded bg-accent px-4 text-sm font-medium text-accent-fg"
                  onClick={() => downloadBytes(bytes(), outName(file, 'flattened'))}
                >
                  Download the flattened PDF
                </button>
              </div>
              <Show when={f.signatures > 0}>
                <p class="rounded border border-warning bg-warning-soft p-3 text-sm text-fg" role="alert">
                  {f.signatures === 1 ? 'One field was a signature field.' : `${f.signatures} fields were signature fields.`} Its
                  picture stays on the page, but the copy is not signed. Any change to a signed PDF breaks its signatures, so keep
                  the original if the signature matters.
                </p>
              </Show>
              <p class="text-sm text-muted">
                Comments, highlights, links and other annotations that are not form fields are left as they were.
              </p>
            </div>
          )}
        </Show>
      )}
    </PdfInspectTool>
  );
}
