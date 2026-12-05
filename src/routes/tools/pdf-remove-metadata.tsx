import { Show } from 'solid-js';
import PdfInspectTool, { FactTable, downloadBytes, outName, runInspectJob, type Fact } from '../../components/PdfInspectTool';
import { Preview } from '../previews/pdf-remove-metadata';
import { formatPdfDate } from '@core/pdf/inspect/format';
import type { InspectReply } from '@core/pdf/inspect/protocol';
import type { PdfReport } from '@core/pdf/inspect/inspect';
import copy from '../../catalogue/pdf-remove-metadata/copy';

/**
 * PDF Remove Metadata (English only; see src/catalogue). Picking the file
 * strips it, in a worker: there is no setting to choose first. The After list
 * is read back from the new file, not assumed from what was deleted.
 */

type Stripped = Extract<InspectReply, { job: 'strip' }>;

const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString('en')} ${n === 1 ? one : many}`;

async function strip(file: File, signal: AbortSignal): Promise<Stripped> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const reply = await runInspectJob({ job: 'strip', bytes }, signal);
  if (reply.job !== 'strip') throw new Error('Unexpected reply');
  return reply;
}

function rows(r: PdfReport): Fact[] {
  const out: Fact[] = r.info.map((e) => ({
    label: e.key,
    value: /Date$/.test(e.key) ? formatPdfDate(e.value) : e.value || '(empty)',
  }));
  out.push({ label: 'XMP metadata', value: r.xmpStreams ? plural(r.xmpStreams, 'stream') : 'None' });
  return out;
}

export default function Tool() {
  return (
    <PdfInspectTool<Stripped> tool="pdf-remove-metadata" copy={copy} preview={Preview} run={strip} busyText="Removing the metadata…">
      {(s, file) => {
        const had = s.removed.infoEntries + s.removed.xmpStreams > 0;
        return (
          <div class="space-y-6">
            <div class={`rounded border p-4 ${had ? 'border-success bg-success-soft' : 'border-border bg-surface'}`} role="status">
              <p class="text-lg font-semibold text-fg">
                {had
                  ? `Removed ${plural(s.removed.infoEntries, 'Info field')} and ${plural(s.removed.xmpStreams, 'XMP stream')}`
                  : 'This PDF had no Info metadata and no XMP'}
              </p>
              <p class="mt-1 text-sm text-fg">
                The copy is saved as a complete new file, so earlier revisions inside the original are gone too.
                <Show when={s.removed.orphans > 0}>
                  {' '}
                  {plural(s.removed.orphans, 'leftover object')} that nothing referred to {s.removed.orphans === 1 ? 'was' : 'were'} dropped as well.
                </Show>
              </p>
              <button
                type="button"
                class="mt-3 inline-flex min-h-11 items-center rounded bg-accent px-4 text-sm font-medium text-accent-fg"
                onClick={() => downloadBytes(s.bytes, outName(file, 'no-metadata'))}
              >
                Download the clean PDF
              </button>
            </div>

            <FactTable title="Before" rows={rows(s.before)} />
            <FactTable
              title="After"
              rows={s.after.info.length || s.after.xmpStreams ? rows(s.after) : [{ label: 'Info and XMP', value: 'None' }]}
            />

            <p class="text-sm text-muted">
              Not removed: the text and images on the pages, hidden layers, comments, form field values, bookmarks,
              attachments and what is inside them, the document ID, and any EXIF inside embedded photos.
            </p>
          </div>
        );
      }}
    </PdfInspectTool>
  );
}
