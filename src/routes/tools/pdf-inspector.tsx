import { For, Show } from 'solid-js';
import PdfInspectTool, { FactTable, LockedNote, readReport, type Fact } from '../../components/PdfInspectTool';
import { Preview } from '../previews/pdf-inspector';
import { describePages, toUnits } from '@core/pdf/inspect/paper';
import { formatBytes, formatPdfDate } from '@core/pdf/inspect/format';
import type { PdfReport } from '@core/pdf/inspect/inspect';
import copy from '../../catalogue/pdf-inspector/copy';

/**
 * PDF Inspector (English only; see src/catalogue). One overview of what a PDF
 * holds, every line read from the file in a worker, plus a count of its
 * objects by type for anyone who wants to see the structure underneath.
 */

const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString('en')} ${n === 1 ? one : many}`;
const yesNo = (b: boolean) => (b ? 'Yes' : 'No');

function sizeLine(r: PdfReport): string {
  const d = describePages(r.pages);
  if (!d.usual) return 'No pages';
  const u = d.usual;
  const w = toUnits(u.shownWidth);
  const h = toUnits(u.shownHeight);
  const name = u.paper ? `${u.paper} ${u.orientation}, ` : '';
  const base = `${name}${w.mm} × ${h.mm} mm (${w.pt} × ${h.pt} pt)`;
  const odd = d.pages.filter((p) => p.differs).length;
  return odd ? `${base}, with ${plural(odd, 'page')} in another size` : base;
}

function overview(r: PdfReport): Fact[] {
  const version = r.catalogVersion && r.catalogVersion !== r.header
    ? `PDF ${r.header ?? '?'} in the header, ${r.catalogVersion} in the catalog`
    : `PDF ${r.header ?? 'version not stated'}`;
  const rows: Fact[] = [
    { label: 'Version', value: version },
    { label: 'Pages', value: plural(r.pageCount, 'page') },
    { label: 'Page size', value: sizeLine(r) },
    { label: 'File size', value: formatBytes(r.fileSize) },
    { label: 'Encrypted', value: r.encrypted ? 'Yes, it needs a password' : 'No' },
  ];
  if (r.encrypted) return rows;
  const missing = r.fonts.filter((f) => !f.embedded).length;
  const fontNames = r.fonts.map((f) => f.name).join(', ');
  rows.push(
    {
      label: 'Fonts',
      value: r.fonts.length
        ? `${plural(r.fonts.length, 'font')} (${fontNames}), ${missing ? `${missing.toLocaleString('en')} not embedded` : 'all embedded'}`
        : 'None',
    },
    { label: 'Images', value: r.images.length.toLocaleString('en') },
    { label: 'Attachments', value: r.attachments.length.toLocaleString('en') },
    { label: 'Form fields', value: r.formFields.toLocaleString('en') },
    { label: 'Tagged (accessible structure)', value: yesNo(r.tagged) },
    {
      label: 'Fast web view (linearized)',
      value: r.linearized === 'yes' ? 'Yes' : r.linearized === 'stale' ? 'No. It was, but a later edit broke it' : 'No',
    },
    { label: 'JavaScript', value: r.javascript ? `Yes, ${plural(r.javascript, 'action')}` : 'None' },
  );
  return rows;
}

function metadata(r: PdfReport): Fact[] {
  const rows: Fact[] = r.info.map((e) => ({
    label: e.key,
    value: /Date$/.test(e.key) ? formatPdfDate(e.value) : e.value || '(empty)',
  }));
  rows.push({ label: 'XMP metadata', value: r.xmp ? `Yes, ${formatBytes(r.xmp.bytes)}` : 'No' });
  return rows;
}

export default function Tool() {
  return (
    <PdfInspectTool<PdfReport> tool="pdf-inspector" copy={copy} preview={Preview} run={(f, s) => readReport(f, s)}>
      {(r) => (
        <div class="space-y-6">
          <FactTable title="Overview" rows={overview(r)} />
          <Show when={r.encrypted}>
            <LockedNote />
          </Show>
          <Show when={!r.encrypted}>
            <Show
              when={r.info.length > 0 || r.xmp}
              fallback={<p class="text-sm text-muted">This PDF carries no Info metadata and no XMP.</p>}
            >
              <FactTable title="Metadata" rows={metadata(r)} />
            </Show>
            <section>
              <h2 class="mb-2 text-sm font-semibold text-fg">Structure</h2>
              <p class="mb-2 text-sm text-muted">
                {plural(r.objects.total, 'object')} in the file, counted by type. Pages, fonts and images are objects;
                so is every small dictionary that ties them together.
              </p>
              <div class="overflow-hidden rounded border border-border">
                <table class="w-full text-sm">
                  <thead class="bg-surface text-left text-muted">
                    <tr>
                      <th scope="col" class="px-3 py-2 font-medium">Type</th>
                      <th scope="col" class="px-3 py-2 text-right font-medium">Count</th>
                    </tr>
                  </thead>
                  <tbody>
                    <For each={r.objects.byType}>
                      {(t) => (
                        <tr class="border-t border-border">
                          <td class="px-3 py-2 text-fg">{t.type}</td>
                          <td class="px-3 py-2 text-right font-mono text-fg">{t.count.toLocaleString('en')}</td>
                        </tr>
                      )}
                    </For>
                  </tbody>
                </table>
              </div>
            </section>
          </Show>
        </div>
      )}
    </PdfInspectTool>
  );
}
