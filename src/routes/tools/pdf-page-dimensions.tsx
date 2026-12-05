import { For, Show } from 'solid-js';
import PdfInspectTool, { openReport } from '../../components/PdfInspectTool';
import { Preview } from '../previews/pdf-page-dimensions';
import { describePages, toUnits, type PageSize } from '@core/pdf/inspect/paper';
import type { PdfReport } from '@core/pdf/inspect/inspect';
import copy from '../../catalogue/pdf-page-dimensions/copy';

/**
 * PDF Page Dimensions (English only; see src/catalogue). Every page's size in
 * the three units people ask in, the paper name when it is one, and which
 * pages break from the rest. Sizes are as a viewer shows them: the crop box,
 * turned by the page's rotation.
 */

const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString('en')} ${n === 1 ? one : many}`;

const mm = (p: PageSize) => `${toUnits(p.shownWidth).mm} × ${toUnits(p.shownHeight).mm} mm`;
const inches = (p: PageSize) => `${toUnits(p.shownWidth).in} × ${toUnits(p.shownHeight).in} in`;
const pts = (p: PageSize) => `${toUnits(p.shownWidth).pt} × ${toUnits(p.shownHeight).pt} pt`;
const named = (p: PageSize) => (p.paper ? `${p.paper} ${p.orientation}` : `${p.orientation[0]!.toUpperCase()}${p.orientation.slice(1)}, not a standard paper size`);

export default function Tool() {
  return (
    <PdfInspectTool<PdfReport> tool="pdf-page-dimensions" copy={copy} preview={Preview} run={(f, s) => openReport(f, s)}>
      {(r) => {
        const d = describePages(r.pages);
        const odd = d.pages.filter((p) => p.differs);
        return (
          <div class="space-y-6">
            <Show when={d.usual} fallback={<p class="text-sm text-muted">This PDF has no pages.</p>}>
              {(u) => (
                <div class="rounded border border-border bg-surface p-4" role="status">
                  <p class="text-lg font-semibold text-fg">
                    {d.mixed
                      ? `${plural(r.pageCount - odd.length, 'page')} of ${r.pageCount.toLocaleString('en')} are ${named(u())}`
                      : `All ${plural(r.pageCount, 'page')} are ${named(u())}`}
                  </p>
                  <p class="mt-1 font-mono text-sm text-fg">{mm(u())}</p>
                  <p class="font-mono text-sm text-muted">
                    {inches(u())} · {pts(u())}
                  </p>
                  <Show when={odd.length}>
                    <p class="mt-3 text-sm text-fg">
                      {odd.length === 1 ? 'Page' : 'Pages'} {odd.map((p) => p.number).join(', ')}{' '}
                      {odd.length === 1 ? 'differs' : 'differ'} from the rest. They are marked below.
                    </p>
                  </Show>
                </div>
              )}
            </Show>

            <section>
              <h2 class="mb-2 text-sm font-semibold text-fg">Every page</h2>
              <ol class="divide-y divide-border rounded border border-border">
                <For each={d.pages}>
                  {(p) => (
                    <li class={`px-3 py-2 text-sm ${p.differs ? 'bg-warning-soft' : ''}`}>
                      <p class="font-medium text-fg">
                        Page {p.number}: {named(p)}
                        <Show when={p.differs}>
                          <span class="ms-2 rounded border border-warning px-1.5 text-xs font-medium text-fg">Differs</span>
                        </Show>
                      </p>
                      <p class="font-mono text-xs text-muted">
                        {mm(p)} · {inches(p)} · {pts(p)}
                        <Show when={p.rotation}> · rotated {p.rotation}°</Show>
                      </p>
                    </li>
                  )}
                </For>
              </ol>
            </section>
          </div>
        );
      }}
    </PdfInspectTool>
  );
}
