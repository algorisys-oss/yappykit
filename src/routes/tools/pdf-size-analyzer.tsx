import { For, Show } from 'solid-js';
import { A } from '@solidjs/router';
import PdfInspectTool, { openReport } from '../../components/PdfInspectTool';
import { Preview } from '../previews/pdf-size-analyzer';
import { pathFor } from '../../i18n/routes';
import { formatBytes } from '@core/pdf/inspect/format';
import type { SizeKind } from '@core/pdf/inspect/inspect';
import type { PdfReport } from '@core/pdf/inspect/inspect';
import copy from '../../catalogue/pdf-size-analyzer/copy';

/**
 * PDF Size Analyzer (English only; see src/catalogue). Where the bytes of a PDF
 * go, by kind, with the single largest objects named. Every kind is measured
 * as stored in the file, and "structure" is the remainder, so the parts always
 * add up to the file size exactly.
 */

const KIND: Record<SizeKind, string> = {
  images: 'Images',
  fonts: 'Fonts',
  content: 'Page content and drawings',
  attachments: 'Attachments',
  metadata: 'XMP metadata',
  other: 'Other streams',
  structure: 'Structure (dictionaries, cross-reference data, object streams)',
};

const pct = (part: number, whole: number) => (whole ? Math.round((part / whole) * 1000) / 10 : 0);

export default function Tool() {
  return (
    <PdfInspectTool<PdfReport> tool="pdf-size-analyzer" copy={copy} preview={Preview} run={(f, s) => openReport(f, s)}>
      {(r) => {
        const kinds = r.size.byKind.filter((k) => k.bytes > 0).sort((a, b) => b.bytes - a.bytes);
        const top = kinds[0];
        return (
          <div class="space-y-6">
            <div class="rounded border border-border bg-surface p-4" role="status">
              <p class="text-2xl font-semibold text-fg">{formatBytes(r.fileSize)}</p>
              <Show when={top}>
                {(t) => (
                  <p class="mt-1 text-sm text-fg">
                    {KIND[t().kind].replace(/ \(.*\)$/, '')} {t().kind === 'structure' || t().kind === 'metadata' ? 'takes' : 'take'} the most space: {pct(t().bytes, r.fileSize)}% of the file.
                  </p>
                )}
              </Show>
            </div>

            <section>
              <h2 class="mb-2 text-sm font-semibold text-fg">By kind</h2>
              <ul class="space-y-3">
                <For each={kinds}>
                  {(k) => (
                    <li class="text-sm">
                      <div class="flex flex-wrap items-baseline justify-between gap-x-3">
                        <span class="text-fg">{KIND[k.kind]}</span>
                        <span class="font-mono text-muted">
                          {formatBytes(k.bytes)} · {pct(k.bytes, r.fileSize)}%
                        </span>
                      </div>
                      <div class="mt-1 h-2 overflow-hidden rounded bg-surface" aria-hidden="true">
                        <div class="h-full rounded bg-accent" style={{ width: `${pct(k.bytes, r.fileSize)}%` }} />
                      </div>
                    </li>
                  )}
                </For>
              </ul>
            </section>

            <section>
              <h2 class="mb-2 text-sm font-semibold text-fg">Largest objects</h2>
              <Show when={r.size.largest.length > 0} fallback={<p class="text-sm text-muted">This file has no streams.</p>}>
                <ol class="divide-y divide-border rounded border border-border">
                  <For each={r.size.largest}>
                    {(o) => (
                      <li class="flex flex-wrap items-baseline justify-between gap-x-3 px-3 py-2 text-sm">
                        <span class="text-fg [overflow-wrap:anywhere]">
                          {o.label}
                          <span class="block text-xs text-muted">
                            Object {o.ref.split(' ')[0]} · {KIND[o.kind].replace(/ \(.*\)$/, '')}
                          </span>
                        </span>
                        <span class="font-mono text-fg">{formatBytes(o.bytes)}</span>
                      </li>
                    )}
                  </For>
                </ol>
              </Show>
            </section>

            <p class="text-sm text-fg">
              To make the file smaller, the{' '}
              <A href={pathFor('pdf-compress', 'en')} class="text-accent underline">
                PDF compressor
              </A>{' '}
              can bring it under a size you choose.
            </p>
          </div>
        );
      }}
    </PdfInspectTool>
  );
}
