import { createMemo, createSignal, onCleanup, Show } from 'solid-js';
import { Button, SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { Gate } from '../../components/GenerateTool';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { ITERATIONS } from '@core/crypto/text-cipher';
import { FileCipherError, HEADER_BYTES, MAX_FILE_BYTES, isEncryptedFile, readHeader } from '@core/crypto/file-cipher';
import type { FileCipherMessage, FileCipherRequest } from '@core/crypto/file-cipher.worker';
import { formatBytes } from '@core/files/sizes';
import { Preview } from '../previews/encrypt-file';
import copy from '../../catalogue/encrypt-file/copy';

type Mode = 'encrypt' | 'decrypt';

const ROUNDS = ITERATIONS.toLocaleString('en');

const UI = {
  file: 'File',
  fileHint: 'Any file up to 2 GB. Pick a .enc file made here to decrypt it.',
  mode: 'Direction',
  encrypt: 'Encrypt',
  decrypt: 'Decrypt',
  detected: 'This is a file encrypted here, so it will be decrypted. Type the password it was locked with.',
  password: 'Password',
  passwordHint:
    'Anyone who gets the encrypted file can try passwords on their own computer, as fast as it allows. A long random passphrase holds; a short or common password does not.',
  confirm: 'Type the password again',
  mismatch: 'The two passwords differ.',
  show: 'Show password',
  noRecovery:
    'If you lose the password, the file is gone for good. Nobody, this site included, can open it without the password: there is no reset and no back door. Keep the original until you have checked the encrypted copy opens.',
  key: `Working out the key from your password (${ROUNDS} rounds of PBKDF2). This takes a moment on purpose.`,
  failed: 'Something went wrong. Nothing was produced.',
};

/**
 * Encrypt File (English only; see src/catalogue), which also opens what it
 * makes: the decrypt-file catalogue row points here. AES-256-GCM in 1 MiB
 * chunks with a PBKDF2 key, in a worker (core/crypto/file-cipher). The mode
 * follows the file: one that starts with the format's magic is decrypted.
 */
export default function Tool() {
  useSeo('encrypt-file', copy);
  const [file, setFile] = createSignal<File | null>(null);
  const [mode, setMode] = createSignal<Mode>('encrypt');
  const [detected, setDetected] = createSignal(false);
  const [password, setPassword] = createSignal('');
  const [confirm, setConfirm] = createSignal('');
  const [reveal, setReveal] = createSignal(false);
  const [progress, setProgress] = createSignal<number | null>(null);
  const [result, setResult] = createSignal<{ url: string; name: string; size: number } | null>(null);
  const [error, setError] = createSignal('');

  let worker: Worker | null = null;
  /** Any change makes the result stale: drop it, and any run still under way. */
  function reset() {
    worker?.terminate();
    worker = null;
    const r = result();
    if (r) URL.revokeObjectURL(r.url);
    setResult(null);
    setProgress(null);
    setError('');
  }
  onCleanup(reset);

  const encrypting = () => mode() === 'encrypt';
  const mismatch = createMemo(() => encrypting() && confirm() !== '' && confirm() !== password());
  const tooBig = createMemo(() => encrypting() && (file()?.size ?? 0) > MAX_FILE_BYTES);
  const ready = createMemo(
    () => !!file() && progress() === null && password() !== '' && !tooBig() && (!encrypting() || confirm() === password()),
  );

  async function pick(f: File | null) {
    reset();
    setFile(f);
    setDetected(false);
    if (!f) return;
    const head = new Uint8Array(await f.slice(0, HEADER_BYTES).arrayBuffer());
    if (file() !== f) return;
    const ours = isEncryptedFile(head);
    setDetected(ours);
    setMode(ours ? 'decrypt' : 'encrypt');
    if (ours) {
      // A version or header this page cannot read is worth saying before a password is typed.
      try {
        readHeader(head);
      } catch (err) {
        setError(err instanceof FileCipherError ? err.message : UI.failed);
      }
    }
  }

  function pickMode(next: Mode) {
    if (next === mode()) return;
    reset();
    setMode(next);
    setConfirm('');
    const f = file();
    if (next === 'decrypt' && f) {
      void f
        .slice(0, HEADER_BYTES)
        .arrayBuffer()
        .then((b) => {
          try {
            readHeader(new Uint8Array(b));
          } catch (err) {
            if (mode() === 'decrypt' && file() === f) setError(err instanceof FileCipherError ? err.message : UI.failed);
          }
        });
    }
  }

  function run() {
    const f = file();
    if (!f) return;
    reset();
    setProgress(0);
    const w = new Worker(new URL('../../core/crypto/file-cipher.worker.ts', import.meta.url), { type: 'module' });
    worker = w;
    w.onmessage = (e: MessageEvent<FileCipherMessage>) => {
      if (worker !== w) return;
      const m = e.data;
      if (m.type === 'progress') return setProgress(m.fraction);
      if (m.type === 'done') setResult({ url: URL.createObjectURL(m.blob), name: m.name, size: m.blob.size });
      else setError(m.message);
      setProgress(null);
      w.terminate();
      worker = null;
    };
    w.onerror = () => {
      if (worker !== w) return;
      setError(UI.failed);
      setProgress(null);
      w.terminate();
      worker = null;
    };
    w.postMessage({ mode: mode(), file: f, password: password() } satisfies FileCipherRequest);
  }

  function download() {
    const r = result();
    if (!r) return;
    const a = document.createElement('a');
    a.href = r.url;
    a.download = r.name;
    a.click();
  }

  const field = 'box-border min-h-11 w-full rounded border border-border bg-bg p-3 text-sm text-fg';
  const input =
    'box-border block w-full cursor-pointer rounded border border-border bg-bg p-2 text-sm text-fg file:me-3 file:cursor-pointer file:rounded file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-accent-fg';
  const quiet =
    'inline-flex min-h-11 items-center rounded border border-border bg-transparent px-3 text-sm font-medium text-fg transition hover:border-accent';

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="encrypt-file" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <Gate tool="encrypt-file">
        <div class="mt-8 space-y-5">
          <div class="rounded border border-dashed border-border bg-surface p-4">
            <label class="mb-2 block text-sm font-medium" for="encrypt-file-file">
              {UI.file}
            </label>
            <input
              id="encrypt-file-file"
              type="file"
              aria-describedby="encrypt-file-file-hint"
              onChange={(e) => void pick(e.currentTarget.files?.[0] ?? null)}
              class={input}
            />
            <p id="encrypt-file-file-hint" class="mt-2 text-xs text-muted">
              {UI.fileHint} It is read here and never uploaded.
            </p>
            <Show when={file()}>
              {(f) => (
                <p class="mb-0 mt-2 text-sm text-muted">
                  <span class="break-all font-medium text-fg">{f().name}</span> · {formatBytes(f().size)}
                </p>
              )}
            </Show>
          </div>

          <SegmentedControl
            aria-label={UI.mode}
            options={[
              { value: 'encrypt', label: UI.encrypt },
              { value: 'decrypt', label: UI.decrypt },
            ]}
            value={mode()}
            onChange={pickMode}
          />
          <Show when={detected() && !encrypting()}>
            <p class="text-sm text-fg">{UI.detected}</p>
          </Show>
          <Show when={tooBig()}>
            <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
              This file is {formatBytes(file()!.size)}. This page encrypts files up to 2 GB, because the result is held in the browser's memory. For bigger
              files, use a desktop tool such as 7-Zip or age.
            </p>
          </Show>

          <div class="space-y-3">
            <div>
              <label class="mb-2 block text-sm font-medium" for="encrypt-file-password">
                {UI.password}
              </label>
              <input
                id="encrypt-file-password"
                type={reveal() ? 'text' : 'password'}
                autocomplete={encrypting() ? 'new-password' : 'off'}
                value={password()}
                onInput={(e) => {
                  reset();
                  setPassword(e.currentTarget.value);
                }}
                aria-describedby={encrypting() ? 'encrypt-file-password-hint' : undefined}
                class={field}
              />
              <Show when={encrypting()}>
                <p id="encrypt-file-password-hint" class="mt-1 text-xs text-muted">
                  {UI.passwordHint}{' '}
                  <a href="/passphrase-generator" class="text-accent underline">
                    Make a passphrase
                  </a>
                  .
                </p>
              </Show>
            </div>
            <Show when={encrypting()}>
              <div>
                <label class="mb-2 block text-sm font-medium" for="encrypt-file-confirm">
                  {UI.confirm}
                </label>
                <input
                  id="encrypt-file-confirm"
                  type={reveal() ? 'text' : 'password'}
                  autocomplete="new-password"
                  value={confirm()}
                  onInput={(e) => {
                    reset();
                    setConfirm(e.currentTarget.value);
                  }}
                  aria-invalid={mismatch() ? 'true' : undefined}
                  class={`${field} ${mismatch() ? 'border-danger' : ''}`}
                />
                <Show when={mismatch()}>
                  <p class="mt-1 text-xs text-danger">{UI.mismatch}</p>
                </Show>
              </div>
            </Show>
            <label class="flex min-h-11 items-center gap-2 text-sm text-fg">
              <input type="checkbox" checked={reveal()} onChange={(e) => setReveal(e.currentTarget.checked)} />
              {UI.show}
            </label>
          </div>

          <Show when={encrypting()}>
            <p class="rounded border border-border bg-surface p-3 text-sm text-fg">{UI.noRecovery}</p>
          </Show>

          <Button onClick={run} disabled={!ready()}>
            {encrypting() ? UI.encrypt : UI.decrypt}
          </Button>

          <Show when={progress() !== null}>
            <div>
              <div
                class="h-2 overflow-hidden rounded bg-surface"
                role="progressbar"
                aria-label={encrypting() ? 'Encrypting the file' : 'Decrypting the file'}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round((progress() ?? 0) * 100)}
              >
                <div class="h-full bg-accent transition-[width]" style={{ width: `${(progress() ?? 0) * 100}%` }} />
              </div>
              <p class="mt-1 text-xs text-muted" role="status">
                {progress() === 0 ? UI.key : `${encrypting() ? 'Encrypting' : 'Decrypting'}… ${Math.round((progress() ?? 0) * 100)}%`}
              </p>
            </div>
          </Show>

          <Show when={error()}>
            <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
              {error()}
            </p>
          </Show>

          <Show when={result()}>
            {(r) => (
              <div class="flex flex-wrap items-center justify-between gap-3 rounded border border-success bg-success-soft p-3" role="status">
                <p class="m-0 text-sm text-fg">
                  <span class="break-all font-medium">{r().name}</span> · {formatBytes(r().size)}
                  <span class="block text-xs text-muted">
                    {encrypting() ? 'Send the file any way you like. Share the password a different way.' : 'Every part passed its check: this is the original file.'}
                  </span>
                </p>
                <button type="button" class={quiet} onClick={download}>
                  Download
                </button>
              </div>
            )}
          </Show>

          <p class="text-xs text-muted">Encrypted and decrypted on this device. The file and the password are not sent anywhere.</p>
        </div>
      </Gate>
      <ToolContent route="encrypt-file" copy={copy} />
    </main>
  );
}
