import { createSignal, Show, type JSX } from 'solid-js';
import { detectCapabilities, evaluate } from '@core/capability';
import { capabilitiesFor } from '../lib/tool-capabilities';
import { NO_WORKERS, downloadText, useTableSession, type TableSession } from '../lib/table-worker';
import { outName } from '@core/tabular/grid';
import { SAMPLE_ORDERS } from '@core/tabular/sample';
import type { JobValue, TableJob, View } from '@core/tabular/session';
import type { AnyToolKey } from '../i18n/routes';
import { CsvOpen, OpenedLine, type Opened } from './CsvKit';

/**
 * The shell of the CSV table tools (analyzer, chart, cleaner, duplicates,
 * missing values, sort and filter): the capability gate, the worker session
 * and the file opener. Once a file is open the page's own panel takes over.
 */

export const primaryButton =
  'inline-flex min-h-11 cursor-pointer items-center rounded border-0 bg-accent px-4 text-sm font-medium text-accent-fg transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60';

export interface TableCtx {
  session: TableSession;
  opened: () => Opened;
  /** Runs a job on the open table; the error, if any, is shown by the shell. */
  run: (job: TableJob) => Promise<{ value: JobValue; view?: View } | null>;
  busy: () => boolean;
  /** Downloads the last transform's result, named after the open file. */
  downloadResult: (suffix: string) => Promise<void>;
}

export default function TableTool(props: { id: string; tool: AnyToolKey; children: (ctx: TableCtx) => JSX.Element }) {
  const supported = evaluate(capabilitiesFor(props.tool), detectCapabilities()).supported;
  return (
    <Show
      when={supported}
      fallback={
        <p class="mt-8 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
          {NO_WORKERS}
        </p>
      }
    >
      <Body {...props} />
    </Show>
  );
}

function Body(props: Parameters<typeof TableTool>[0]) {
  const session = useTableSession();
  const [opened, setOpened] = createSignal<Opened | null>(null);
  const [busy, setBusy] = createSignal(false);
  const [error, setError] = createSignal('');

  async function run(job: TableJob) {
    setBusy(true);
    setError('');
    const r = await session.request({ type: 'job', job });
    setBusy(false);
    if (!r.ok) {
      setError(r.error);
      return null;
    }
    return r.type === 'job' ? { value: r.value, view: r.view } : null;
  }

  async function downloadResult(suffix: string) {
    const o = opened();
    if (!o) return;
    const r = await session.request({ type: 'csv', which: 'result' });
    if (!r.ok) {
      setError(r.error);
      return;
    }
    if (r.type === 'csv') downloadText(outName(o.name, suffix), r.csv);
  }

  return (
    <div class="mt-8 space-y-6">
      <CsvOpen id={`${props.id}-file`} session={session} sample={SAMPLE_ORDERS} onOpen={setOpened} />
      <Show when={opened()}>
        {(o) => (
          <div class="space-y-6">
            <OpenedLine opened={o()} />
            {props.children({ session, opened: o, run, busy, downloadResult })}
          </div>
        )}
      </Show>
      <Show when={error()}>
        <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
          {error()}
        </p>
      </Show>
    </div>
  );
}
