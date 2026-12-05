import { For, Show } from 'solid-js';
import PdfInspectTool, { FactTable, LockedNote, readReport } from '../../components/PdfInspectTool';
import { Preview } from '../previews/pdf-version';
import { effectiveVersion, versionAtLeast } from '@core/pdf/inspect/format';
import type { PdfReport } from '@core/pdf/inspect/inspect';
import copy from '../../catalogue/pdf-version/copy';

/**
 * PDF Version (English only; see src/catalogue). The version a PDF declares,
 * from its first line and from its catalog, and a short list of features it
 * uses that only exist from a given version on. The list is short on purpose:
 * each entry is something that can be detected exactly.
 */

export default function Tool() {
  return (
    <PdfInspectTool<PdfReport> tool="pdf-version" copy={copy} preview={Preview} run={(f, s) => readReport(f, s)}>
      {(r) => {
        const effective = effectiveVersion(r.header, r.catalogVersion);
        const above = r.features.filter((f) => !versionAtLeast(effective, f.since));
        return (
          <div class="space-y-6">
            <div class="rounded border border-border bg-surface p-4" role="status">
              <p class="text-2xl font-semibold text-fg">{effective ? `PDF ${effective}` : 'No version declared'}</p>
              <p class="mt-1 text-sm text-muted">
                {r.catalogVersion && effective === r.catalogVersion && r.catalogVersion !== r.header
                  ? `The header says ${r.header ?? 'nothing'}, and the catalog raises it to ${r.catalogVersion}.`
                  : 'Read from the first line of the file.'}
              </p>
            </div>
            <FactTable
              rows={[
                { label: 'Header (%PDF- line)', value: r.header ? `PDF ${r.header}` : 'Missing' },
                { label: 'Catalog /Version', value: r.catalogVersion ? `PDF ${r.catalogVersion}` : 'Not set' },
                { label: 'Version in effect', value: effective ? `PDF ${effective}` : 'Unknown' },
              ]}
            />
            <Show when={r.encrypted}>
              <LockedNote />
            </Show>
            <Show when={!r.encrypted}>
              <section>
                <h2 class="mb-2 text-sm font-semibold text-fg">Features that need a minimum version</h2>
                <Show
                  when={r.features.length > 0}
                  fallback={<p class="text-sm text-muted">None of the features this page checks is used in this file.</p>}
                >
                  <ul class="divide-y divide-border rounded border border-border">
                    <For each={r.features}>
                      {(f) => {
                        const ok = versionAtLeast(effective, f.since);
                        return (
                          <li class="flex flex-wrap items-baseline justify-between gap-2 px-3 py-2 text-sm">
                            <span class="text-fg">{f.label}</span>
                            <span class={ok ? 'text-muted' : 'font-medium text-danger'}>
                              PDF {f.since} or later{ok ? ', within the declared version' : ', later than the declared version'}
                            </span>
                          </li>
                        );
                      }}
                    </For>
                  </ul>
                  <p class="mt-3 text-sm text-fg">
                    {above.length === 0
                      ? 'Every checked feature fits the declared version.'
                      : `${above.length} ${above.length === 1 ? 'feature needs' : 'features need'} a later version than the file declares. Most viewers open it anyway, but a strict checker will flag it.`}
                  </p>
                </Show>
              </section>
            </Show>
          </div>
        );
      }}
    </PdfInspectTool>
  );
}
