import { createMemo, createSignal, For, onCleanup, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import { Field, Gate, inputClass } from '../../components/GenerateTool';
import { FileHashPreview } from '../generate-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { usePasteFiles, anyFile } from '../../lib/paste';
import { HASH_ALGORITHMS, compareChecksum, type HashAlgorithm } from '@core/crypto/hash';
import type { FileHashMessage, FileHashRequest } from '@core/crypto/file-hash.worker';
import copy from '../../catalogue/file-hash/copy';

const NOTES: Partial<Record<HashAlgorithm, string>> = {
  MD5: 'Not secure: catches damage, not tampering.',
  'SHA-1': 'Weak: collisions have been made on purpose.',
};

const size = (n: number) =>
  n < 1024 ? `${n} B` : n < 1024 ** 2 ? `${(n / 1024).toFixed(1)} KB` : n < 1024 ** 3 ? `${(n / 1024 ** 2).toFixed(1)} MB` : `${(n / 1024 ** 3).toFixed(2)} GB`;

/**
 * File Hash Checker (English only; see src/catalogue). The file is read by a
 * worker on this device; only the digests come back to the page.
 */
export default function Tool() {
  useSeo('file-hash', copy);
  const [file, setFile] = createSignal<File | null>(null);
  const [progress, setProgress] = createSignal<number | null>(null);
  const [results, setResults] = createSignal<Partial<Record<HashAlgorithm, string>> | null>(null);
  const [error, setError] = createSignal('');
  const [checksum, setChecksum] = createSignal('');
  const [copied, setCopied] = createSignal<HashAlgorithm | null>(null);
  const [dragging, setDragging] = createSignal(false);

  let worker: Worker | null = null;
  const stop = () => {
    worker?.terminate();
    worker = null;
  };
  onCleanup(stop);

  function accept(f: File) {
    // A new file cancels the one still being read.
    stop();
    setFile(f);
    setResults(null);
    setError('');
    setProgress(0);
    const w = new Worker(new URL('../../core/crypto/file-hash.worker.ts', import.meta.url), { type: 'module' });
    worker = w;
    w.onmessage = (e: MessageEvent<FileHashMessage>) => {
      if (worker !== w) return;
      const m = e.data;
      if (m.type === 'progress') setProgress(m.fraction);
      else {
        if (m.type === 'done') setResults(m.results);
        else setError(m.message);
        setProgress(null);
        stop();
      }
    };
    w.onerror = () => {
      if (worker !== w) return;
      setError('The file could not be hashed in this browser.');
      setProgress(null);
      stop();
    };
    w.postMessage({ file: f, algorithms: [...HASH_ALGORITHMS] } satisfies FileHashRequest);
  }

  usePasteFiles(anyFile, (files) => accept(files[0]!));

  const verdict = createMemo(() => {
    const r = results();
    const c = checksum().trim();
    return r && c ? compareChecksum(c, r) : null;
  });

  async function copyHash(a: HashAlgorithm, text: string) {
    await navigator.clipboard.writeText(text);
    setCopied(a);
    setTimeout(() => setCopied((k) => (k === a ? null : k)), 1500);
  }

  const quiet =
    'inline-flex min-h-11 items-center rounded border border-border bg-transparent px-3 text-sm font-medium text-fg transition hover:border-accent';

  return (
    <main
      class="mx-auto max-w-2xl px-6 py-12"
      onDragOver={(e) => {
        if (!e.dataTransfer?.types.includes('Files')) return;
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(e) => {
        if (e.relatedTarget === null) setDragging(false);
      }}
      onDrop={(e) => {
        const f = e.dataTransfer?.files[0];
        setDragging(false);
        if (!f) return;
        e.preventDefault();
        accept(f);
      }}
    >
      <ToolHero title={copy.heroTitle} tool="file-hash" preview={FileHashPreview}>
        {copy.heroNote}
      </ToolHero>
      <Gate tool="file-hash">
        <div class="mt-8 space-y-6">
          <div class={`rounded border border-dashed p-4 ${dragging() ? 'border-accent bg-accent-soft' : 'border-border bg-surface'}`}>
            <label class="mb-2 block text-sm font-medium" for="file-hash-file">
              File
            </label>
            <input
              id="file-hash-file"
              type="file"
              onChange={(e) => {
                const f = e.currentTarget.files?.[0];
                if (f) accept(f);
              }}
              class="box-border block w-full cursor-pointer rounded border border-border bg-bg p-2 text-sm text-fg file:me-3 file:cursor-pointer file:rounded file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-accent-fg"
            />
            <p class="mt-2 text-xs text-muted">Or drop a file anywhere on this page, or paste one. It is read here and never uploaded.</p>
          </div>

          <Show when={file()}>
            {(f) => (
              <p class="text-sm text-muted">
                <span class="break-all font-medium text-fg">{f().name}</span> · {size(f().size)}
              </p>
            )}
          </Show>

          <Show when={progress() !== null}>
            <div>
              <div
                class="h-2 overflow-hidden rounded bg-surface"
                role="progressbar"
                aria-label="Hashing the file"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round((progress() ?? 0) * 100)}
              >
                <div class="h-full bg-accent transition-[width]" style={{ width: `${(progress() ?? 0) * 100}%` }} />
              </div>
              <p class="mt-1 text-xs text-muted" role="status">
                Hashing… {Math.round((progress() ?? 0) * 100)}%
              </p>
            </div>
          </Show>

          <Show when={error()}>
            <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
              {error()}
            </p>
          </Show>

          <Field id="file-hash-checksum" label="Checksum" hint="Paste the checksum from the download page: a bare hash, a line from SHA256SUMS, or an SRI value.">
            <input
              id="file-hash-checksum"
              type="text"
              autocomplete="off"
              spellcheck={false}
              value={checksum()}
              onInput={(e) => setChecksum(e.currentTarget.value)}
              aria-describedby="file-hash-checksum-hint"
              class={`${inputClass} font-mono`}
            />
          </Field>

          <Show when={verdict()}>
            {(v) => (
              <p
                class={`rounded border p-3 text-sm font-medium text-fg ${
                  v().status === 'match' ? 'border-success bg-success-soft' : v().status === 'mismatch' ? 'border-danger bg-danger-soft' : 'border-border bg-surface'
                }`}
                role="status"
              >
                {(() => {
                  const r = v();
                  if (r.status === 'match') return `Matches (${r.algorithm}). This is the file the checksum describes.`;
                  if (r.status === 'mismatch') return `Does not match. The file’s ${r.algorithm} is different from the one you pasted. Try downloading it again.`;
                  return 'Not a checksum this tool can read. Paste an MD5, SHA-1, SHA-256, SHA-384 or SHA-512 in hex, or an SRI value.';
                })()}
              </p>
            )}
          </Show>
          <Show when={checksum().trim() && !results() && progress() === null}>
            <p class="text-sm text-muted">Choose a file to compare against this checksum.</p>
          </Show>

          <Show when={results()}>
            {(r) => (
              <div class="space-y-4">
                <For each={HASH_ALGORITHMS}>
                  {(a) => (
                    <div>
                      <div class="mb-2 flex flex-wrap items-center justify-between gap-2">
                        <label class="block text-sm font-medium" for={`file-hash-${a}`}>
                          {a}
                        </label>
                        <button type="button" class={quiet} onClick={() => void copyHash(a, r()[a] ?? '')} aria-label={`Copy ${a}`}>
                          {copied() === a ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                      <input
                        id={`file-hash-${a}`}
                        readOnly
                        value={r()[a] ?? ''}
                        spellcheck={false}
                        class={`${inputClass} font-mono`}
                      />
                      <Show when={NOTES[a]}>
                        <p class="mt-1 text-xs text-muted">{NOTES[a]}</p>
                      </Show>
                    </div>
                  )}
                </For>
              </div>
            )}
          </Show>
        </div>
      </Gate>
      <ToolContent route="file-hash" copy={copy} />
    </main>
  );
}
