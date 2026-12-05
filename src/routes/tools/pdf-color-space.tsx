import { For, Show } from 'solid-js';
import PdfInspectTool, { openReport } from '../../components/PdfInspectTool';
import { Preview } from '../previews/pdf-color-space';
import { colourVerdict, pageList, type ColourVerdict } from '@core/pdf/inspect/format';
import type { ColourSpaceInfo, PdfReport } from '@core/pdf/inspect/inspect';
import copy from '../../catalogue/pdf-color-space/copy';

/**
 * PDF Colour Space (English only; see src/catalogue). Answers the print shop's
 * question, "is it CMYK?", from the colour spaces each page sets and each image
 * is stored in, then shows the detail behind the answer.
 */

const VERDICT: Record<ColourVerdict, { title: string; tone: string }> = {
  cmyk: { title: 'CMYK only', tone: 'border-success bg-success-soft' },
  rgb: { title: 'Contains RGB', tone: 'border-warning bg-warning-soft' },
  mixed: { title: 'Mixed RGB and CMYK', tone: 'border-warning bg-warning-soft' },
  gray: { title: 'Grey or spot colours only', tone: 'border-success bg-success-soft' },
  none: { title: 'No colour set', tone: 'border-border bg-surface' },
};

const isRgb = (s: ColourSpaceInfo) => s.model === 'rgb' || s.model === 'lab';

function rgbWhere(r: PdfReport): string {
  const pages = r.colour.filter((p) => p.spaces.some(isRgb)).map((p) => p.page);
  const images = r.images.filter((im) => im.colourSpace && isRgb(im.colourSpace)).length;
  const parts: string[] = [];
  if (pages.length) parts.push(`RGB is used on ${pages.length === 1 ? 'page' : 'pages'} ${pageList(pages)}`);
  if (images) parts.push(`${images.toLocaleString('en')} ${images === 1 ? 'image is' : 'images are'} stored in RGB`);
  return parts.length ? `${parts.join(', and ')}.` : '';
}

export default function Tool() {
  return (
    <PdfInspectTool<PdfReport> tool="pdf-color-space" copy={copy} preview={Preview} run={(f, s) => openReport(f, s)}>
      {(r) => {
        const verdict = colourVerdict([
          ...r.colour.map((p) => p.spaces),
          r.images.flatMap((im) => (im.colourSpace ? [im.colourSpace] : [])),
        ]);
        const v = VERDICT[verdict];
        return (
          <div class="space-y-6">
            <div class={`rounded border p-4 ${v.tone}`} role="status">
              <p class="text-2xl font-semibold text-fg">{v.title}</p>
              <Show when={verdict === 'rgb' || verdict === 'mixed'}>
                <p class="mt-1 text-sm text-fg">{rgbWhere(r)} A print shop will convert it, or ask you to.</p>
              </Show>
              <Show when={verdict === 'cmyk'}>
                <p class="mt-1 text-sm text-fg">No page and no image uses RGB.</p>
              </Show>
            </div>

            <section>
              <h2 class="mb-2 text-sm font-semibold text-fg">By page</h2>
              <ol class="divide-y divide-border rounded border border-border">
                <For each={r.colour}>
                  {(p) => (
                    <li class="px-3 py-2 text-sm">
                      <span class="font-medium text-fg">Page {p.page}: </span>
                      <span class={p.spaces.some(isRgb) ? 'text-fg' : 'text-muted'}>
                        {p.spaces.length ? p.spaces.map((s) => s.label).join(', ') : 'No colour set on this page'}
                      </span>
                    </li>
                  )}
                </For>
              </ol>
            </section>

            <section>
              <h2 class="mb-2 text-sm font-semibold text-fg">By image</h2>
              <Show when={r.images.length > 0} fallback={<p class="text-sm text-muted">This PDF has no images.</p>}>
                <ul class="divide-y divide-border rounded border border-border">
                  <For each={r.images}>
                    {(im) => (
                      <li class="px-3 py-2 text-sm">
                        <p class="font-medium text-fg">
                          {im.colourSpace ? im.colourSpace.label : 'Stencil mask (painted in the current colour)'}
                        </p>
                        <p class="text-xs text-muted">
                          {im.width} × {im.height} px
                          {im.bitsPerComponent ? ` · ${im.bitsPerComponent} bits per channel` : ''} ·{' '}
                          {im.pages.length ? `${im.pages.length === 1 ? 'page' : 'pages'} ${pageList(im.pages)}` : 'not drawn on any page'}
                        </p>
                      </li>
                    )}
                  </For>
                </ul>
              </Show>
            </section>
          </div>
        );
      }}
    </PdfInspectTool>
  );
}
