import { createMemo, createSignal, For, onCleanup, Show } from 'solid-js';
import { Button, Switch } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { useI18n } from '../../i18n/runtime';
import { usePasteFiles, isPdf } from '../../lib/paste';
import { ENCRYPTED, UNREADABLE, kb, pagesLabel } from '../../components/PdfPagesTool';
import { inspect, build } from '@core/pdf/pages/client';
import { planInterleave, outputName } from '@core/pdf/pages/plan';
import { Preview } from '../previews/pdf-interleave';
import copy from '../../catalogue/pdf-interleave/copy';

/**
 * Interleave PDF pages (English only; see src/catalogue).
 *
 * Two files in, one out: front, back, front, back. The job it exists for is a
 * one-sided scanner, where the fronts are scanned as one file and the stack is
 * turned over for the backs, which then come out last page first. So the one
 * choice offered is that situation, stated as it happens, and the page shows
 * the resulting order before anything is written.
 */

interface Slot {
  name: string;
  size: number;
  bytes: Uint8Array;
  pageCount: number;
}

const SLOTS = [
  { id: 'interleave-a', label: 'Choose the first PDF', hint: 'The fronts, or the pages that go first.' },
  { id: 'interleave-b', label: 'Choose the second PDF', hint: 'The backs, or the pages that go between them.' },
] as const;

/** Past this many pages the order is summarised rather than listed in full. */
const ORDER_SHOWN = 24;

export default function PdfInterleaveTool() {
  const { m, path } = useI18n();
  useSeo('pdf-interleave', copy);

  const [slots, setSlots] = createSignal<(Slot | null)[]>([null, null]);
  const [errors, setErrors] = createSignal<string[]>(['', '']);
  const [reverseB, setReverseB] = createSignal(true);
  const [busy, setBusy] = createSignal(false);
  const [failed, setFailed] = createSignal(false);
  const [output, setOutput] = createSignal<{ url: string; name: string; size: number; pages: number } | null>(null);

  const clearOutput = () => {
    const o = output();
    if (o) URL.revokeObjectURL(o.url);
    setOutput(null);
    setFailed(false);
  };
  onCleanup(clearOutput);

  const put = <T,>(list: T[], i: number, v: T) => list.map((x, k) => (k === i ? v : x));

  async function accept(file: File, i: number) {
    clearOutput();
    setSlots(put(slots(), i, null));
    setErrors(put(errors(), i, ''));
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const info = await inspect(bytes);
      if (!info.ok) {
        setErrors(put(errors(), i, info.reason === 'encrypted' ? ENCRYPTED : UNREADABLE));
        return;
      }
      setSlots(put(slots(), i, { name: file.name, size: file.size, bytes, pageCount: info.pageCount }));
    } catch {
      setErrors(put(errors(), i, UNREADABLE));
    }
  }

  // A paste fills the first empty slot, or the second when both are full.
  usePasteFiles(isPdf, (files) => {
    const free = slots().findIndex((s) => s === null);
    void accept(files[0]!, free < 0 ? 1 : free);
  });

  const plan = createMemo(() => {
    const [a, b] = slots();
    return a && b ? planInterleave(a.pageCount, b.pageCount, reverseB()) : null;
  });

  const orderText = () => {
    const p = plan();
    if (!p) return '';
    const label = (s: (typeof p)[number]) => ('page' in s ? `${s.doc === 0 ? 'A' : 'B'}${s.page}` : '');
    const shown = p.slice(0, ORDER_SHOWN).map(label).join(', ');
    return p.length > ORDER_SHOWN ? `${shown}, and ${p.length - ORDER_SHOWN} more` : shown;
  };

  async function run() {
    const [a, b] = slots();
    const p = plan();
    if (!a || !b || !p) return;
    clearOutput();
    setBusy(true);
    try {
      const [bytes] = await build([a.bytes, b.bytes], [p]);
      setOutput({
        url: URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'application/pdf' })),
        name: outputName(a.name, 'pdf-interleave'),
        size: bytes!.byteLength,
        pages: p.length,
      });
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="pdf-interleave" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <For each={SLOTS}>
          {(slot, i) => (
            <div>
              <label class="mb-2 block text-sm font-medium" for={slot.id}>
                {slot.label}
              </label>
              <input
                id={slot.id}
                type="file"
                accept="application/pdf,.pdf"
                onChange={(e) => {
                  const file = e.currentTarget.files?.[0];
                  e.currentTarget.value = '';
                  if (file) void accept(file, i());
                }}
                class="box-border block w-full cursor-pointer rounded border border-border bg-surface p-2 text-sm text-fg file:me-3 file:cursor-pointer file:rounded file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-accent-fg"
              />
              <p class="mt-2 text-xs text-muted">{slot.hint}</p>
              <Show when={slots()[i()]}>
                {(s) => (
                  <p class="mt-2 text-sm text-fg">
                    {i() === 0 ? 'A' : 'B'}: {s().name} · {pagesLabel(s().pageCount)} · {kb(s().size)}
                  </p>
                )}
              </Show>
              <Show when={errors()[i()]}>
                <p class="mt-2 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
                  {errors()[i()]}{' '}
                  <Show when={errors()[i()] === ENCRYPTED}>
                    <a href={path('pdf-password')} class="text-accent underline">
                      Open the password tool
                    </a>
                  </Show>
                </p>
              </Show>
            </div>
          )}
        </For>
        <p class="m-0 text-xs text-muted">{m.content.pasteHintFile}</p>

        <label class="flex items-center gap-3 text-sm text-fg">
          <Switch
            checked={reverseB()}
            onChange={(v: boolean) => {
              clearOutput();
              setReverseB(v);
            }}
          />
          The second PDF runs last page first
        </label>
        <p class="m-0 text-xs text-muted">
          Leave this on when you turned the stack over to scan the backs: the scanner then reads the back of the last
          sheet first. Turn it off if the second file is already in page order.
        </p>

        <Show when={plan()}>
          {(p) => (
            <div class="space-y-3">
              <Show when={slots()[0]!.pageCount !== slots()[1]!.pageCount}>
                <p class="m-0 rounded border border-warning bg-warning-soft p-3 text-sm text-fg" role="status">
                  The files have different page counts ({slots()[0]!.pageCount} and {slots()[1]!.pageCount}). The
                  pages left over from the longer one go at the end.
                </p>
              </Show>
              <p class="m-0 text-sm text-fg" role="status">
                The new PDF will have {pagesLabel(p().length)}, in this order: <span class="font-mono">{orderText()}</span>
              </p>
              <Button onClick={() => void run()} disabled={busy()}>
                {busy() ? 'Writing the PDF…' : 'Interleave the pages'}
              </Button>
            </div>
          )}
        </Show>

        <Show when={typeof Worker === 'undefined'}>
          <p class="m-0 text-xs text-muted">
            This browser cannot run background work, so the page may pause while the PDF is written.
          </p>
        </Show>

        <Show when={failed()}>
          <p class="m-0 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
            The new PDF could not be written. One of the files may be damaged in a way this tool cannot work around.
          </p>
        </Show>

        <Show when={output()}>
          {(o) => (
            <div class="space-y-2 rounded border border-success bg-success-soft p-3">
              <p class="m-0 text-sm text-fg" role="status">
                Done. {o().name} has {pagesLabel(o().pages)}.
              </p>
              <a
                href={o().url}
                download={o().name}
                class="inline-flex items-center rounded bg-accent px-4 py-2 text-sm font-medium text-accent-fg no-underline"
              >
                Download the PDF ({kb(o().size)})
              </a>
            </div>
          )}
        </Show>
      </div>
      <ToolContent route="pdf-interleave" copy={copy} />
    </main>
  );
}
