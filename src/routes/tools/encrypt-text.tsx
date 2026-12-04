import { createMemo, createSignal, Show } from 'solid-js';
import { Button, SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { Gate } from '../../components/GenerateTool';
import { Preview } from '../previews/encrypt-text';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { CipherError, ITERATIONS, MAX_CHARS, decryptText, encryptText } from '@core/crypto/text-cipher';
import copy from '../../catalogue/encrypt-text/copy';

type Mode = 'encrypt' | 'decrypt';

const ROUNDS = ITERATIONS.toLocaleString('en');

const UI = {
  mode: 'Direction',
  encrypt: 'Encrypt',
  decrypt: 'Decrypt',
  textEncrypt: 'Text to encrypt',
  textDecrypt: 'Encrypted text',
  textDecryptHint: 'It starts with ykenc1. Line breaks added by email or chat are ignored.',
  password: 'Password',
  passwordHint:
    'Anyone who gets the encrypted text can try passwords on their own computer, as fast as it allows. A long random passphrase holds; a short or common password does not.',
  confirm: 'Type the password again',
  mismatch: 'The two passwords differ.',
  show: 'Show password',
  noRecovery: 'Keep the password safe. Nobody, this site included, can open the text without it: there is no reset and no back door.',
  busy: `Working out the key from your password (${ROUNDS} rounds of PBKDF2). This takes a moment on purpose.`,
  outEncrypt: 'Encrypted text',
  outDecrypt: 'Decrypted text',
  doneEncrypt: 'Send this line any way you like. Share the password a different way.',
  copy: 'Copy',
  copied: 'Copied',
  download: 'Download .txt',
  failed: 'Something went wrong. Nothing was produced.',
};

/**
 * Encrypt Text (English only; see src/catalogue). AES-256-GCM with a key from
 * PBKDF2-HMAC-SHA-256, all through WebCrypto (core/crypto/text-cipher).
 *
 * The key derivation is slow by design, so the page runs only on a button
 * press, never as you type. WebCrypto works asynchronously, so the page stays
 * usable meanwhile; any edit drops the run under way and its result.
 */
export default function Tool() {
  useSeo('encrypt-text', copy);
  const [mode, setMode] = createSignal<Mode>('encrypt');
  const [text, setText] = createSignal('');
  const [password, setPassword] = createSignal('');
  const [confirm, setConfirm] = createSignal('');
  const [reveal, setReveal] = createSignal(false);
  const [busy, setBusy] = createSignal(false);
  const [result, setResult] = createSignal('');
  const [error, setError] = createSignal('');
  const [copied, setCopied] = createSignal(false);

  let latest = 0;
  /** Any change makes the result stale: drop it, and any run still under way. */
  function reset() {
    latest++;
    setBusy(false);
    setResult('');
    setError('');
    setCopied(false);
  }

  const encrypting = () => mode() === 'encrypt';
  const mismatch = createMemo(() => encrypting() && confirm() !== '' && confirm() !== password());
  const ready = createMemo(
    () => !busy() && text().trim() !== '' && password() !== '' && (!encrypting() || confirm() === password()),
  );

  async function run() {
    reset();
    const id = latest;
    const enc = encrypting();
    setBusy(true);
    try {
      const out = enc ? await encryptText(text(), password()) : await decryptText(text(), password());
      if (id !== latest) return;
      setResult(out);
    } catch (err) {
      if (id !== latest) return;
      setError(err instanceof CipherError ? err.message : UI.failed);
    } finally {
      if (id === latest) setBusy(false);
    }
  }

  function pickMode(next: Mode) {
    if (next === mode()) return;
    reset();
    setMode(next);
    setText('');
    setConfirm('');
  }

  async function copyResult() {
    await navigator.clipboard.writeText(result());
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function download() {
    const url = URL.createObjectURL(new Blob([result()], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = encrypting() ? 'encrypted.txt' : 'decrypted.txt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const field = 'box-border w-full rounded border border-border bg-bg p-3 text-sm text-fg';
  const quiet =
    'inline-flex min-h-11 items-center rounded border border-border bg-transparent px-3 text-sm font-medium text-fg transition hover:border-accent disabled:cursor-not-allowed disabled:opacity-50';
  const over = () => text().length > MAX_CHARS;

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="encrypt-text" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <Gate tool="encrypt-text">
        <div class="mt-8 space-y-5">
          <SegmentedControl
            aria-label={UI.mode}
            options={[
              { value: 'encrypt', label: UI.encrypt },
              { value: 'decrypt', label: UI.decrypt },
            ]}
            value={mode()}
            onChange={pickMode}
          />

          <div>
            <label class="mb-2 block text-sm font-medium" for="encrypt-text-input">
              {encrypting() ? UI.textEncrypt : UI.textDecrypt}
            </label>
            <textarea
              id="encrypt-text-input"
              rows={encrypting() ? 6 : 4}
              value={text()}
              onInput={(e) => {
                reset();
                setText(e.currentTarget.value);
              }}
              spellcheck={false}
              aria-describedby={encrypting() ? undefined : 'encrypt-text-input-hint'}
              class={`${field} ${encrypting() ? '' : 'font-mono break-all'}`}
            />
            <Show when={!encrypting()}>
              <p id="encrypt-text-input-hint" class="mt-1 text-xs text-muted">
                {UI.textDecryptHint}
              </p>
            </Show>
            <Show when={over()}>
              <p class="mt-1 text-xs text-danger">
                That is {text().length.toLocaleString('en')} characters. This tool takes up to {MAX_CHARS.toLocaleString('en')} at a time:
                split it and work in parts.
              </p>
            </Show>
          </div>

          <div class="space-y-3">
            <div>
              <label class="mb-2 block text-sm font-medium" for="encrypt-text-password">
                {UI.password}
              </label>
              <input
                id="encrypt-text-password"
                type={reveal() ? 'text' : 'password'}
                autocomplete={encrypting() ? 'new-password' : 'off'}
                value={password()}
                onInput={(e) => {
                  reset();
                  setPassword(e.currentTarget.value);
                }}
                aria-describedby={encrypting() ? 'encrypt-text-password-hint' : undefined}
                class={`${field} min-h-11`}
              />
              <Show when={encrypting()}>
                <p id="encrypt-text-password-hint" class="mt-1 text-xs text-muted">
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
                <label class="mb-2 block text-sm font-medium" for="encrypt-text-confirm">
                  {UI.confirm}
                </label>
                <input
                  id="encrypt-text-confirm"
                  type={reveal() ? 'text' : 'password'}
                  autocomplete="new-password"
                  value={confirm()}
                  onInput={(e) => {
                    reset();
                    setConfirm(e.currentTarget.value);
                  }}
                  aria-invalid={mismatch() ? 'true' : undefined}
                  class={`${field} min-h-11 ${mismatch() ? 'border-danger' : ''}`}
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

          <Button onClick={() => void run()} disabled={!ready() || over()}>
            {encrypting() ? UI.encrypt : UI.decrypt}
          </Button>

          <Show when={busy()}>
            <p class="text-sm text-muted" role="status">
              {UI.busy}
            </p>
          </Show>

          <Show when={error()}>
            <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
              {error()}
            </p>
          </Show>

          <Show when={result() !== ''}>
            <div>
              <div class="mb-2 flex flex-wrap items-center justify-between gap-2">
                <label class="block text-sm font-medium" for="encrypt-text-output">
                  {encrypting() ? UI.outEncrypt : UI.outDecrypt}
                </label>
                <div class="flex flex-wrap gap-2">
                  <button type="button" class={quiet} onClick={() => void copyResult()}>
                    {copied() ? UI.copied : UI.copy}
                  </button>
                  <button type="button" class={quiet} onClick={download}>
                    {UI.download}
                  </button>
                </div>
              </div>
              <textarea
                id="encrypt-text-output"
                readOnly
                rows={6}
                value={result()}
                spellcheck={false}
                class={`${field} ${encrypting() ? 'font-mono break-all' : ''}`}
              />
              <Show when={encrypting()}>
                <p class="mt-1 text-xs text-muted" role="status">
                  {UI.doneEncrypt}
                </p>
              </Show>
            </div>
          </Show>

          <p class="text-xs text-muted">Encrypted and decrypted on this device. The text and the password are not sent anywhere.</p>
        </div>
      </Gate>
      <ToolContent route="encrypt-text" copy={copy} />
    </main>
  );
}
