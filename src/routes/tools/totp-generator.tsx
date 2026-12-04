import { createEffect, createMemo, createSignal, on, onCleanup, onMount, Show } from 'solid-js';
import { Button, SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { Field, Gate, inputClass } from '../../components/GenerateTool';
import { TotpPreview } from '../generate-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { base32ToBytes, parseOtpauth, secondsLeft, totp, type OtpAlgorithm } from '@core/crypto/totp';
import copy from '../../catalogue/totp-generator/copy';

type Source = { key: Uint8Array; issuer: string; account: string } | { error: string } | null;

/** "287082" as "287 082", the way authenticator apps show it. */
const spaced = (code: string) => (code.length === 6 ? `${code.slice(0, 3)} ${code.slice(3)}` : code.length === 8 ? `${code.slice(0, 4)} ${code.slice(4)}` : code);

/** The usual choices, plus whatever a pasted link asked for, so it shows as chosen. */
const withCurrent = (standard: number[], current: number) => (standard.includes(current) ? standard : [...standard, current].sort((a, b) => a - b));

/**
 * 2FA Code Generator (English only; see src/catalogue). The secret lives in a
 * signal while the tab is open: never in the URL, never in storage.
 */
export default function Tool() {
  useSeo('totp-generator', copy);
  const [input, setInput] = createSignal('');
  const [digits, setDigits] = createSignal(6);
  const [period, setPeriod] = createSignal(30);
  const [algorithm, setAlgorithm] = createSignal<OtpAlgorithm>('SHA-1');
  const [now, setNow] = createSignal(Date.now());
  const [codes, setCodes] = createSignal<{ current: string; next: string } | null>(null);
  const [copied, setCopied] = createSignal(false);

  onMount(() => {
    // Quarter-second ticks keep the countdown within a beat of the real clock.
    const timer = setInterval(() => setNow(Date.now()), 250);
    onCleanup(() => clearInterval(timer));
  });

  const source = createMemo((): Source => {
    const s = input().trim();
    if (!s) return null;
    try {
      if (/^otpauth:/i.test(s)) {
        const link = parseOtpauth(s);
        return { key: base32ToBytes(link.secret), issuer: link.issuer, account: link.account };
      }
      return { key: base32ToBytes(s), issuer: '', account: '' };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'This is not a secret this tool can read.' };
    }
  });

  // A pasted link carries its own settings; fill them in once, when it changes.
  createEffect(
    on(input, (s) => {
      if (!/^otpauth:/i.test(s.trim())) return;
      try {
        const link = parseOtpauth(s);
        setDigits(link.digits);
        setPeriod(link.period);
        setAlgorithm(link.algorithm);
      } catch {
        // source() shows the message.
      }
    }),
  );

  const sourceError = () => {
    const s = source();
    return s && 'error' in s ? s.error : '';
  };

  const step = () => Math.floor(now() / 1000 / period());

  // Recompute only when the step or a setting changes, not on every tick.
  let run = 0;
  createEffect(
    on([source, step, digits, period, algorithm], async ([src, , d, p, a]) => {
      const mine = ++run;
      if (!src || 'error' in src) {
        setCodes(null);
        return;
      }
      const at = now();
      const [current, next] = await Promise.all([
        totp(src.key, { at, digits: d, period: p, algorithm: a }),
        totp(src.key, { at: at + p * 1000, digits: d, period: p, algorithm: a }),
      ]);
      if (mine === run) setCodes({ current, next });
    }),
  );

  async function copyCode() {
    const c = codes();
    if (!c) return;
    await navigator.clipboard.writeText(c.current);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const left = () => secondsLeft(now(), period());

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="totp-generator" preview={TotpPreview}>
        {copy.heroNote}
      </ToolHero>
      <Gate tool="totp-generator">
        <div class="mt-8 space-y-6">
          <div class="space-y-4 rounded border border-border bg-surface p-4">
            <Field
              id="totp-secret"
              label="Secret or otpauth:// link"
              hint="Letters A to Z and digits 2 to 7. Spaces and lower case are fine. Kept on this page only, and forgotten when you close the tab."
            >
              <input
                id="totp-secret"
                type="text"
                autocomplete="off"
                spellcheck={false}
                value={input()}
                onInput={(e) => setInput(e.currentTarget.value)}
                aria-describedby="totp-secret-hint"
                placeholder="JBSW Y3DP EHPK 3PXP"
                class={`${inputClass} font-mono`}
              />
            </Field>
            <div class="flex flex-wrap gap-6">
              <div>
                <p class="mb-1 text-sm font-medium">Digits</p>
                <SegmentedControl
                  aria-label="Digits"
                  options={withCurrent([6, 8], digits()).map((n) => ({ value: String(n), label: String(n) }))}
                  value={String(digits())}
                  onChange={(v) => setDigits(Number(v))}
                />
              </div>
              <div>
                <p class="mb-1 text-sm font-medium">Every</p>
                <SegmentedControl
                  aria-label="Every"
                  options={withCurrent([30, 60], period()).map((n) => ({ value: String(n), label: `${n} s` }))}
                  value={String(period())}
                  onChange={(v) => setPeriod(Number(v))}
                />
              </div>
              <div>
                <p class="mb-1 text-sm font-medium">Algorithm</p>
                <SegmentedControl
                  aria-label="Algorithm"
                  options={[
                    { value: 'SHA-1', label: 'SHA-1' },
                    { value: 'SHA-256', label: 'SHA-256' },
                    { value: 'SHA-512', label: 'SHA-512' },
                  ]}
                  value={algorithm()}
                  onChange={setAlgorithm}
                />
              </div>
            </div>
          </div>

          <Show when={sourceError()}>
            {(msg) => (
              <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
                {msg()}
              </p>
            )}
          </Show>

          <Show when={!source()}>
            <p class="text-sm text-muted">Paste a secret or an otpauth:// link to see the current code.</p>
          </Show>

          <Show when={codes()}>
            {(c) => {
              const who = () => {
                const s = source();
                return s && 'key' in s ? [s.issuer, s.account].filter(Boolean).join(' · ') : '';
              };
              return (
                <div class="rounded border border-border bg-surface p-4">
                  <Show when={who()}>
                    <p class="text-sm text-muted">{who()}</p>
                  </Show>
                  <p class="m-0 font-mono text-4xl font-bold tracking-wider text-fg" aria-live="polite">
                    {spaced(c().current)}
                  </p>
                  <div
                    class="mt-3 h-1.5 overflow-hidden rounded bg-bg"
                    role="progressbar"
                    aria-label="Time left for this code"
                    aria-valuemin={0}
                    aria-valuemax={period()}
                    aria-valuenow={left()}
                  >
                    <div class={`h-full ${left() <= 5 ? 'bg-danger' : 'bg-accent'}`} style={{ width: `${(left() / period()) * 100}%` }} />
                  </div>
                  <p class="mt-2 text-sm text-muted">
                    Changes in {left()} s. Next code: <span class="font-mono text-fg">{spaced(c().next)}</span>
                  </p>
                  <div class="mt-4">
                    <Button onClick={() => void copyCode()}>{copied() ? 'Copied' : 'Copy code'}</Button>
                  </div>
                </div>
              );
            }}
          </Show>
        </div>
      </Gate>
      <ToolContent route="totp-generator" copy={copy} />
    </main>
  );
}
