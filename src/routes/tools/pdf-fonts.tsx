import { For, Show } from 'solid-js';
import PdfInspectTool, { FactTable, openReport } from '../../components/PdfInspectTool';
import { Preview } from '../previews/pdf-fonts';
import { pageList } from '@core/pdf/inspect/format';
import type { FontInfo } from '@core/pdf/inspect/inspect';
import type { PdfReport } from '@core/pdf/inspect/inspect';
import copy from '../../catalogue/pdf-fonts/copy';

/**
 * PDF Fonts (English only; see src/catalogue). Every font the file defines,
 * whether its glyphs travel inside the file, and the pages that actually draw
 * text with it, read from the drawing operators rather than the resource lists.
 */

const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString('en')} ${n === 1 ? one : many}`;

function embeddedText(f: FontInfo): string {
  if (f.embedded) return f.type === 'Type3' ? 'Yes (its glyphs are drawings inside the file)' : 'Yes';
  return f.standard14 ? 'No. It is one of the 14 standard PDF fonts, so the viewer supplies its own copy' : 'No';
}

export default function Tool() {
  return (
    <PdfInspectTool<PdfReport> tool="pdf-fonts" copy={copy} preview={Preview} run={(f, s) => openReport(f, s)}>
      {(r) => {
        const missing = r.fonts.filter((f) => !f.embedded);
        return (
          <div class="space-y-6">
            <div class="rounded border border-border bg-surface p-4" role="status">
              <p class="text-lg font-semibold text-fg">
                {r.fonts.length === 0
                  ? 'This PDF defines no fonts.'
                  : `${plural(r.fonts.length, 'font')}. ${
                      missing.length === 0
                        ? 'All are embedded.'
                        : `${missing.length.toLocaleString('en')} ${missing.length === 1 ? 'is' : 'are'} not embedded.`
                    }`}
              </p>
              <Show when={r.fonts.length === 0}>
                <p class="mt-1 text-sm text-muted">A PDF with no fonts has no text layer: it is usually a scan or pictures of pages.</p>
              </Show>
            </div>

            <Show when={missing.length > 0}>
              <div class="rounded border border-warning bg-warning-soft p-4 text-sm text-fg">
                <p class="font-medium">Why a font that is not embedded can print differently</p>
                <p class="mt-1">
                  The file names the font but does not carry it. Each viewer and printer then draws the text with a font of its
                  own: the same font if it is installed, otherwise the closest match it has. A substitute has different letter
                  widths and shapes, so lines can break in new places and some characters can come out wrong.
                  {missing.every((f) => f.standard14)
                    ? ' Every missing font here is a standard PDF font, which readers replace with a close match, so the risk is small but not zero.'
                    : ''}
                </p>
              </div>
            </Show>

            <For each={r.fonts}>
              {(f) => (
                <FactTable
                  title={f.name || '(unnamed font)'}
                  rows={[
                    ...(f.subset ? [{ label: 'Stored as', value: f.baseFont }] : []),
                    { label: 'Type', value: f.type },
                    { label: 'Embedded', value: embeddedText(f) },
                    { label: 'Subset', value: f.subset ? 'Yes, only the characters this file uses' : 'No' },
                    { label: 'Pages', value: f.pages.length ? pageList(f.pages) : 'Not drawn on any page' },
                  ]}
                />
              )}
            </For>
          </div>
        );
      }}
    </PdfInspectTool>
  );
}
