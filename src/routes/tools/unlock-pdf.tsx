import { createSignal, createMemo, onCleanup, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { Gate } from '../../components/GenerateTool';
import { download } from '../../components/DesignControls';
import { Preview } from '../previews/unlock-pdf';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { usePasteFiles, isPdf } from '../../lib/paste';
import { unlockPdf, looksEncrypted, checkPassword, PdfPasswordError, type EncryptError } from '@core/pdf/encrypt';
import copy from '../../catalogue/unlock-pdf/copy';

/**
 * Unlock PDF (English only; see src/catalogue). One outcome — a PDF with
 * nothing in the way of opening, printing, copying or editing it — reached
 * without asking the visitor to know which kind of lock is on their file.
 *
 * The page tries an empty-password decrypt the moment a file is chosen
 * (@core/pdf/encrypt unlockPdf). That alone clears a restrictions-only PDF, the
 * "I don't have the password" case that is actually solvable: the file opens
 * for anyone already, so no password is needed to lift its print/copy/edit
 * limits. Only when that attempt comes back `wrongPassword` — meaning the file
 * genuinely cannot be opened without its password — does a password field
 * appear. We never claim to recover or break an open password; there is no
 * honest way to, and nothing here is uploaded to try.
 *
 * Like the other qpdf tools this route is cross-origin isolated (qpdf hangs
 * without it), so it carries its own COOP/COEP headers and a full page load.
 */

type Phase = 'choose' | 'working' | 'needsPassword' | 'done' | 'nothingToDo';

const kb = (n: number) => (n < 1024 * 1024 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1024 / 1024).toFixed(2)} MB`);

const REASON: Record<EncryptError, string> = {
  wrongPassword: 'That password did not open the PDF. Check it and try again.',
  notPdf: 'That file is not a PDF we can read.',
  damaged: 'This PDF looks damaged, so it could not be unlocked.',
  notIsolated: 'This page could not start the PDF engine. Reload and try again.',
  failed: 'Something went wrong unlocking this PDF. Try again.',
};

export default function UnlockPdf() {
  useSeo('unlock-pdf', copy);

  const [file, setFile] = createSignal<{ name: string; bytes: Uint8Array } | null>(null);
  const [phase, setPhase] = createSignal<Phase>('choose');
  const [removedRestrictionsOnly, setRemovedRestrictionsOnly] = createSignal(false);
  const [password, setPassword] = createSignal('');
  const [reveal, setReveal] = createSignal(false);
  const [error, setError] = createSignal('');
  const [result, setResult] = createSignal<{ blob: Blob; name: string; bytes: number } | null>(null);

  onCleanup(() => setResult(null));

  const outputName = (name: string) => `${name.replace(/\.pdf$/i, '')}-unlocked.pdf`;

  const finish = (bytes: Uint8Array, name: string, restrictionsOnly: boolean) => {
    setRemovedRestrictionsOnly(restrictionsOnly);
    setResult({
      blob: new Blob([bytes as BlobPart], { type: 'application/pdf' }),
      name: outputName(name),
      bytes: bytes.length,
    });
    setPhase('done');
  };

  async function accept(picked: File[]) {
    const f = picked.find((p) => isPdf(p)) ?? picked[0];
    if (!f) return;
    setError('');
    setResult(null);
    setPassword('');
    const bytes = new Uint8Array(await f.arrayBuffer());
    setFile({ name: f.name, bytes });

    // A PDF with no /Encrypt has nothing to take off. Say so rather than hand
    // back an identical file dressed up as a result.
    if (!looksEncrypted(bytes)) {
      setPhase('nothingToDo');
      return;
    }

    // The free case: strip restrictions with no password. Succeeds for a
    // restrictions-only PDF; a password-to-open PDF rejects the empty password.
    setPhase('working');
    try {
      finish(await unlockPdf(bytes), f.name, true);
    } catch (e) {
      if (e instanceof PdfPasswordError && e.reason === 'wrongPassword') {
        setPhase('needsPassword');
        return;
      }
      setError(e instanceof PdfPasswordError ? REASON[e.reason] : REASON.failed);
      setPhase('needsPassword'); // keep the file; let them retry or re-pick
    }
  }

  async function onPick(e: Event & { currentTarget: HTMLInputElement }) {
    const picked = [...(e.currentTarget.files ?? [])];
    e.currentTarget.value = '';
    await accept(picked);
  }

  usePasteFiles(isPdf, (files) => void accept(files));

  const canSubmit = createMemo(() => phase() === 'needsPassword' && checkPassword(password()) === null);

  async function submitPassword() {
    const f = file();
    if (!f || checkPassword(password()) !== null) return;
    setError('');
    setPhase('working');
    try {
      finish(await unlockPdf(f.bytes, password()), f.name, false);
    } catch (e) {
      setError(e instanceof PdfPasswordError ? REASON[e.reason] : REASON.failed);
      setPhase('needsPassword');
    }
  }

  const reset = () => {
    setFile(null);
    setPhase('choose');
    setPassword('');
    setError('');
    setResult(null);
  };

  const fieldClass = 'block w-full rounded border border-border bg-surface p-2 text-sm text-fg';

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="unlock-pdf" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <Gate tool="unlock-pdf">
        <div class="mt-8 space-y-6">
          <div>
            <label class="mb-2 block text-sm font-medium" for="unlock-pdf-file">
              Choose a PDF
            </label>
            <input
              id="unlock-pdf-file"
              type="file"
              accept="application/pdf,.pdf"
              onChange={onPick}
              class="block w-full cursor-pointer rounded border border-border bg-surface p-2 text-sm text-fg file:me-3 file:cursor-pointer file:rounded file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-accent-fg"
            />
            <p class="mt-2 text-xs text-muted">The file is read on your device and never uploaded.</p>
            <Show when={file()}>
              {(f) => (
                <p class="mt-2 text-xs text-muted">
                  {f().name} · {kb(f().bytes.length)}
                </p>
              )}
            </Show>
          </div>

          <Show when={phase() === 'working'}>
            <p class="text-sm text-muted" role="status">
              Unlocking…
            </p>
          </Show>

          <Show when={phase() === 'nothingToDo'}>
            <div class="space-y-3">
              <p class="rounded border border-border bg-surface p-3 text-sm text-fg" role="status">
                This PDF has no password or usage restrictions on it, so there is nothing to remove. You can use it as it
                is.
              </p>
              <Button onClick={reset}>Choose another PDF</Button>
            </div>
          </Show>

          <Show when={phase() === 'needsPassword'}>
            <div class="space-y-3">
              <p class="rounded border border-border bg-surface p-3 text-sm text-fg">
                This PDF needs a password just to open it. Enter that password to unlock it. If you do not have it, no
                tool can open the file for you, not even this one, because the password is what the file is encrypted
                with.
              </p>
              <div>
                <label class="mb-2 block text-sm font-medium" for="unlock-pdf-password">
                  Password
                </label>
                <input
                  id="unlock-pdf-password"
                  type={reveal() ? 'text' : 'password'}
                  autocomplete="off"
                  value={password()}
                  onInput={(e) => {
                    setError('');
                    setPassword(e.currentTarget.value);
                  }}
                  onKeyDown={(e) => e.key === 'Enter' && canSubmit() && void submitPassword()}
                  class={fieldClass}
                />
              </div>
              <label class="flex items-center gap-2 text-sm text-fg">
                <input type="checkbox" checked={reveal()} onChange={(e) => setReveal(e.currentTarget.checked)} />
                {reveal() ? 'Hide password' : 'Show password'}
              </label>
              <Button onClick={() => void submitPassword()} disabled={!canSubmit()}>
                Unlock
              </Button>
            </div>
          </Show>

          <Show when={error()}>
            <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
              {error()}
            </p>
          </Show>

          <Show when={phase() === 'done' && result()}>
            {(() => {
              const r = result()!;
              return (
                <div class="space-y-3">
                  <p class="text-sm text-fg" role="status">
                    {removedRestrictionsOnly()
                      ? 'Removed the restrictions. This PDF can now be printed, copied and edited freely.'
                      : 'Unlocked. The password has been removed from this PDF.'}
                  </p>
                  <Button onClick={() => download(r.blob, r.name, 'application/pdf')}>
                    Download unlocked PDF ({kb(r.bytes)})
                  </Button>
                </div>
              );
            })()}
          </Show>
        </div>
      </Gate>

      <ToolContent route="unlock-pdf" copy={copy} />
    </main>
  );
}
