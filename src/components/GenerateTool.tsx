import { createEffect, createSignal, For, on, Show, type JSX } from 'solid-js';
import { Button } from '../lib/zen';
import { detectCapabilities, evaluate, type Capability } from '@core/capability';
import { capabilitiesFor } from '../lib/tool-capabilities';
import type { AnyToolKey } from '../i18n/routes';

/**
 * The shared body of the generators (UUIDs, random strings, keys, tokens,
 * .gitignore files and the rest): options on top, and below them one or more
 * results, each with its own Copy and Download, plus one Regenerate.
 *
 * Imports zen, so only tool routes may import it.
 *
 * `generate` is the tool's function, re-run whenever a signal it reads changes
 * and whenever Regenerate is pressed. It may be async (WebCrypto is). Only the
 * signals read BEFORE its first await are tracked, so read every option at the
 * top. It is passed a counter that Regenerate bumps, so a page can keep the
 * same random material while only the formatting changes (Uppercase should not
 * throw away the UUIDs it is formatting).
 *
 * A failure is shown in the caller's own words in place of the results, never
 * next to stale ones. A slow run (a 4096-bit RSA key) shows `busy`; a result
 * that arrives after a newer run started is dropped.
 */

export interface GeneratedOutput {
  label: string;
  text: string;
  /** Offer a download under this name. No name, no download button. */
  filename?: string;
  mime?: string;
  /** Rows for the box; 1 draws a single line. Default 6. */
  rows?: number;
  /** Short lines under the box: a caveat, a warning, a strength estimate. */
  notes?: string[];
}

const UI = {
  regenerate: 'Regenerate',
  copy: 'Copy',
  copied: 'Copied',
  download: 'Download',
  working: 'Working…',
  failed: 'Something went wrong making this.',
};

export default function GenerateTool(props: {
  /** Prefix for element ids, e.g. "uuid". */
  id: string;
  /** The options. */
  children?: JSX.Element;
  generate: (round: number) => GeneratedOutput[] | Promise<GeneratedOutput[]>;
  /** Hide Regenerate where the output follows from the options alone (a branch name). */
  regenerate?: boolean;
  regenerateLabel?: string;
  /** Shown while an async run is under way. */
  busy?: string;
  /** Shown when generate returns nothing. */
  empty?: string;
  /** A line above the results, e.g. "Made on this device. Nothing is uploaded." */
  footnote?: string;
}) {
  const [round, setRound] = createSignal(0);
  const [outputs, setOutputs] = createSignal<GeneratedOutput[]>([]);
  const [error, setError] = createSignal('');
  const [busy, setBusy] = createSignal(false);
  const [copied, setCopied] = createSignal<number | null>(null);

  const message = (err: unknown) => (err instanceof Error && err.message ? err.message : UI.failed);

  let latest = 0;
  createEffect(
    on(round, (r) => {
      // The inner effect tracks whatever generate() reads synchronously; the
      // outer one re-creates it per round, so both kinds of change re-run it.
      createEffect(() => {
        const run = ++latest;
        setCopied(null);
        let result: GeneratedOutput[] | Promise<GeneratedOutput[]>;
        try {
          result = props.generate(r);
        } catch (err) {
          setError(message(err));
          setOutputs([]);
          setBusy(false);
          return;
        }
        if (!(result instanceof Promise)) {
          setError('');
          setOutputs(result);
          setBusy(false);
          return;
        }
        setBusy(true);
        result.then(
          (o) => {
            if (run !== latest) return;
            setError('');
            setOutputs(o);
            setBusy(false);
          },
          (err: unknown) => {
            if (run !== latest) return;
            setError(message(err));
            setOutputs([]);
            setBusy(false);
          },
        );
      });
    }),
  );

  async function copy(i: number, text: string) {
    await navigator.clipboard.writeText(text);
    setCopied(i);
    setTimeout(() => setCopied((k) => (k === i ? null : k)), 1500);
  }

  function download(o: GeneratedOutput) {
    const url = URL.createObjectURL(new Blob([o.text], { type: o.mime ?? 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = o.filename!;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const quiet =
    'inline-flex min-h-11 items-center rounded border border-border bg-transparent px-3 text-sm font-medium text-fg transition hover:border-accent disabled:cursor-not-allowed disabled:opacity-50';

  return (
    <div class="mt-8 space-y-6">
      <Show when={props.children}>
        <div class="space-y-4 rounded border border-border bg-surface p-4">{props.children}</div>
      </Show>

      <Show when={props.regenerate !== false}>
        <Button onClick={() => setRound((n) => n + 1)} disabled={busy()}>
          {props.regenerateLabel ?? UI.regenerate}
        </Button>
      </Show>

      <Show when={busy()}>
        <p class="text-sm text-muted" role="status">
          {props.busy ?? UI.working}
        </p>
      </Show>

      <Show when={error()}>
        <p id={`${props.id}-error`} class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
          {error()}
        </p>
      </Show>

      <Show when={!error() && !busy() && outputs().length === 0 && props.empty}>
        <p class="text-sm text-muted">{props.empty}</p>
      </Show>

      <Show when={!error() && outputs().length > 0}>
        <div class="space-y-5" aria-busy={busy()}>
          <Show when={props.footnote}>
            <p class="text-xs text-muted">{props.footnote}</p>
          </Show>
          <For each={outputs()}>
            {(o, i) => {
              const boxId = () => `${props.id}-out-${i()}`;
              const box = 'box-border w-full rounded border border-border bg-bg p-3 font-mono text-sm text-fg';
              return (
                <div>
                  <div class="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <label class="block text-sm font-medium" for={boxId()}>
                      {o.label}
                    </label>
                    <div class="flex flex-wrap gap-2">
                      <button type="button" class={quiet} onClick={() => void copy(i(), o.text)} aria-label={`${UI.copy} ${o.label}`}>
                        {copied() === i() ? UI.copied : UI.copy}
                      </button>
                      <Show when={o.filename}>
                        <button type="button" class={quiet} onClick={() => download(o)} aria-label={`${UI.download} ${o.filename}`}>
                          {UI.download} {o.filename}
                        </button>
                      </Show>
                    </div>
                  </div>
                  <Show
                    when={o.rows === 1}
                    fallback={
                      <textarea id={boxId()} readOnly rows={o.rows ?? 6} value={o.text} spellcheck={false} class={box} />
                    }
                  >
                    <input id={boxId()} readOnly value={o.text} spellcheck={false} class={`${box} min-h-11`} />
                  </Show>
                  <For each={o.notes ?? []}>{(n) => <p class="mt-1 text-xs text-muted">{n}</p>}</For>
                </div>
              );
            }}
          </For>
        </div>
      </Show>
    </div>
  );
}

/** A labelled control row for the options panel. */
export function Field(props: { id: string; label: string; hint?: string; children: JSX.Element }) {
  return (
    <div>
      <label class="mb-1 block text-sm font-medium" for={props.id}>
        {props.label}
      </label>
      {props.children}
      <Show when={props.hint}>
        <p id={`${props.id}-hint`} class="mt-1 text-xs text-muted">
          {props.hint}
        </p>
      </Show>
    </div>
  );
}

/** Class for a text or number input inside a Field. */
export const inputClass = 'min-h-11 box-border w-full rounded border border-border bg-bg px-3 text-sm text-fg';

/** A whole number from an input, clamped, so a half-typed "1e" never reaches a generator. */
export function clampInt(raw: string, min: number, max: number, fallback: number): number {
  const n = Math.round(Number(raw));
  return Number.isFinite(n) && raw.trim() !== '' ? Math.min(max, Math.max(min, n)) : fallback;
}

const MISSING: Partial<Record<Capability, string>> = {
  webCrypto:
    'This page cannot reach your browser’s built-in cryptography (WebCrypto). Browsers only offer it on secure pages, so check that the address starts with https://, or open it in a current Chrome, Firefox, Safari or Edge.',
  webWorkers: 'This browser cannot run background workers, which this tool needs to read a file without freezing the page.',
  crossOriginIsolated:
    'This page is not cross-origin isolated, which the PDF engine needs. Reload the page; if it still cannot run, open it in a current Chrome, Firefox, Safari or Edge.',
  gamepad:
    'This browser does not let pages read game controllers (the Gamepad API). Open this page in a current Chrome, Edge, Firefox or Safari, on https.',
  webAudio: 'This browser cannot make sound from a page (Web Audio). Open this page in a current Chrome, Firefox, Safari or Edge.',
};

/**
 * The capability gate for a tool page: its children when every required
 * capability is here, and otherwise an honest sentence per missing one in
 * place of a tool that would only fail when used.
 */
export function Gate(props: { tool: AnyToolKey; children: JSX.Element }) {
  const missing = evaluate(capabilitiesFor(props.tool), detectCapabilities()).missingRequired;
  return (
    <Show when={missing.length > 0} fallback={props.children}>
      <div class="mt-8 space-y-2 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
        <For each={missing}>{(c) => <p>{MISSING[c] ?? `This browser is missing ${c}, which this tool needs.`}</p>}</For>
      </div>
    </Show>
  );
}
