import { createSignal, For, onCleanup, onMount, Show } from 'solid-js';
import { Button, SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { PdfFileInput } from '../../components/PdfPage';
import { GhostButton } from '../../components/DesignControls';
import { Preview } from '../previews/pdf-restrict';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { useI18n } from '../../i18n/runtime';
import { usePasteFiles, isPdf } from '../../lib/paste';
import { detectCapabilities, evaluate } from '@core/capability';
import { capabilitiesFor } from '../../lib/tool-capabilities';
import { looksEncrypted, PdfPasswordError } from '@core/pdf/encrypt';
import { PRESETS, presetOf, restrictPdf, makeOwnerPassword, describePermissions, type Limits } from '@core/pdf/restrict';
import { openPdf } from '@core/pdf/view/pdfjs';
import copy from '../../catalogue/pdf-restrict/copy';

/**
 * Restrict PDF Permissions (English only; see src/catalogue).
 *
 * The visitor picks what readers may do; qpdf writes the flags with an owner
 * password (src/core/pdf/restrict.ts). The result is then opened again with
 * pdf.js, and the page lists the permissions it finds. That check is the
 * evidence the file says what was asked; the copy is plain that a reader may
 * ignore it (Firefox's own viewer does, by default).
 *
 * A file that already has a password or limits is turned away: rewriting the
 * limits someone else set, without their owner password, is not this tool's job.
 */

interface Done {
  url: string;
  name: string;
  password: string;
  generated: boolean;
  blocked: string[];
  allowed: string[];
}

const kb = (n: number) => (n < 1024 * 1024 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1024 / 1024).toFixed(2)} MB`);

export default function Tool() {
  const { path } = useI18n();
  useSeo('pdf-restrict', copy);

  const [supported, setSupported] = createSignal(true);
  const [file, setFile] = createSignal<{ name: string; bytes: Uint8Array } | null>(null);
  const [limits, setLimits] = createSignal<Limits>(PRESETS[1]!.limits);
  const [owner, setOwner] = createSignal('');
  const [busy, setBusy] = createSignal(false);
  const [error, setError] = createSignal('');
  const [locked, setLocked] = createSignal(false);
  const [done, setDone] = createSignal<Done | null>(null);

  onMount(() => setSupported(evaluate(capabilitiesFor('pdf-restrict'), detectCapabilities()).supported));

  const clear = () => {
    const d = done();
    if (d) URL.revokeObjectURL(d.url);
    setDone(null);
    setError('');
  };
  onCleanup(clear);

  async function accept(files: File[]) {
    const f = files.find(isPdf) ?? files[0];
    if (!f) return;
    clear();
    const bytes = new Uint8Array(await f.arrayBuffer());
    const already = looksEncrypted(bytes);
    setLocked(already);
    setFile(already ? null : { name: f.name, bytes });
  }
  usePasteFiles(isPdf, (files) => void accept(files));

  const change = (next: Partial<Limits>) => {
    clear();
    setLimits({ ...limits(), ...next });
  };

  async function run() {
    const f = file();
    if (!f) return;
    clear();
    setBusy(true);
    const typed = owner().trim();
    const password = typed || makeOwnerPassword();
    try {
      const out = await restrictPdf(f.bytes, password, limits());
      const blob = new Blob([out as BlobPart], { type: 'application/pdf' });
      // Read it back with a real PDF engine, so the list below is what the
      // file says, not what we meant to write.
      const opened = await openPdf(blob);
      const report = describePermissions(await opened.doc.getPermissions());
      opened.close();
      setDone({
        url: URL.createObjectURL(blob),
        name: `${f.name.replace(/\.pdf$/i, '')}-restricted.pdf`,
        password,
        generated: !typed,
        blocked: report.blocked,
        allowed: report.allowed,
      });
    } catch (e) {
      setError(
        e instanceof PdfPasswordError && e.reason === 'notPdf'
          ? 'This file could not be read as a PDF.'
          : 'The limits could not be added to this PDF. It may be damaged.',
      );
    } finally {
      setBusy(false);
    }
  }

  const preset = () => presetOf(limits());
  const box = 'rounded border border-border bg-surface p-3 text-sm text-fg';
  const field = 'box-border block w-full rounded border border-border bg-bg p-2 text-sm text-fg';

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="pdf-restrict" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <Show
        when={supported()}
        fallback={
          <p class="mt-8 rounded border border-danger bg-danger-soft p-4 text-sm text-fg">
            This browser cannot run the PDF engine this tool needs (it needs cross-origin isolation and WebAssembly). A current Chrome, Edge, Firefox or Safari can.
          </p>
        }
      >
        <div class="mt-8 space-y-6">
          <PdfFileInput id="pdf-restrict-file" onFile={(f) => void accept([f])} hint="Or paste one with Ctrl+V. The PDF is changed in this tab and is not uploaded." />

          <Show when={locked()}>
            <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
              This PDF already has a password or limits on it. Take them off with the password tool first, using its password, then add new limits here.{' '}
              <a href={path('pdf-password')} class="text-accent underline">Open the password tool</a>
            </p>
          </Show>

          <Show when={file()}>
            {(f) => (
              <>
                <p class="text-xs text-muted">
                  {f().name}, {kb(f().bytes.length)}
                </p>

                <div>
                  <label class="mb-2 block text-sm font-medium">What should readers be able to do?</label>
                  <SegmentedControl
                    aria-label="What should readers be able to do?"
                    options={PRESETS.map((p) => ({ value: p.id, label: p.label }))}
                    value={preset() ?? ''}
                    onChange={(id: string) => change(PRESETS.find((p) => p.id === id)!.limits)}
                  />
                  <Show when={!preset()}>
                    <p class="mt-2 text-xs text-muted">Your own mix of limits, set below.</p>
                  </Show>
                </div>

                <fieldset class="space-y-3">
                  <legend class="mb-2 text-sm font-medium">The limits in detail</legend>
                  <div>
                    <label class="mb-1 block text-sm" for="pdf-restrict-print">
                      Printing
                    </label>
                    <select
                      id="pdf-restrict-print"
                      value={limits().print}
                      onChange={(e) => change({ print: e.currentTarget.value as Limits['print'] })}
                      class="min-h-11 rounded border border-border bg-bg px-2 text-sm text-fg"
                    >
                      <option value="full">Allowed</option>
                      <option value="low">Low resolution only</option>
                      <option value="none">Blocked</option>
                    </select>
                  </div>
                  <For
                    each={
                      [
                        ['copy', 'Allow copying text and images'],
                        ['edit', 'Allow editing pages and content'],
                        ['comment', 'Allow comments and filling in forms'],
                      ] as const
                    }
                  >
                    {([key, label]) => (
                      <label class="flex items-center gap-2 text-sm text-fg">
                        <input type="checkbox" checked={limits()[key]} onChange={(e) => change({ [key]: e.currentTarget.checked })} />
                        {label}
                      </label>
                    )}
                  </For>
                </fieldset>

                <div>
                  <label class="mb-2 block text-sm font-medium" for="pdf-restrict-owner">
                    Password to lift the limits later (optional)
                  </label>
                  <input
                    id="pdf-restrict-owner"
                    type="text"
                    autocomplete="off"
                    spellcheck={false}
                    value={owner()}
                    onInput={(e) => {
                      clear();
                      setOwner(e.currentTarget.value);
                    }}
                    class={field}
                  />
                  <p class="mt-2 text-xs text-muted">Leave it empty and a random one is made for you. Readers never need it: the file opens without a password.</p>
                </div>

                <p class={box}>
                  These limits ask PDF readers to block printing, copying or editing, and the common ones do. They are not encryption against a determined person: anyone who can open the file can remove them with the right program. To keep a document private, use a password to open it instead.
                </p>

                <Button onClick={() => void run()} disabled={busy()}>
                  {busy() ? 'Adding limits…' : 'Restrict PDF'}
                </Button>
              </>
            )}
          </Show>

          <Show when={error()}>
            <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
              {error()}
            </p>
          </Show>

          <Show when={done()}>
            {(d) => (
              <div class="space-y-3" role="status">
                <div class={box}>
                  <p class="m-0 font-medium">Checked by opening the restricted file again:</p>
                  <Show when={d().blocked.length}>
                    <p class="m-0 mt-2">Blocked: {d().blocked.join(', ')}.</p>
                  </Show>
                  <Show when={d().allowed.length}>
                    <p class="m-0 mt-1 text-muted">Still allowed: {d().allowed.join(', ')}.</p>
                  </Show>
                </div>
                <div class={box}>
                  <p class="m-0">
                    {d().generated ? 'Password made for you to lift the limits: ' : 'Password to lift the limits: '}
                    <code class="font-mono">{d().password}</code>
                  </p>
                  <p class="m-0 mt-1 text-xs text-muted">Keep it if you may change the limits later. Your original file stays as it was, without limits.</p>
                  <GhostButton onClick={() => void navigator.clipboard?.writeText(d().password)}>Copy password</GhostButton>
                </div>
                <a href={d().url} download={d().name} class="inline-flex items-center rounded bg-accent px-4 py-2 text-sm font-medium text-accent-fg no-underline">
                  Download {d().name}
                </a>
              </div>
            )}
          </Show>
        </div>
      </Show>
      <ToolContent route="pdf-restrict" copy={copy} />
    </main>
  );
}
