import { createMemo, createSignal, For, onCleanup, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import ToolContent from '../tool-content';
import { Preview } from '../previews/bulk-qr-generator';
import { useSeo } from '../../lib/seo';
import { CalcModes } from '../../components/CalcExtras';
import { SelectField } from '../../components/DesignControls';
import { ErrorNote, Pills } from '../../components/ImageGeometryShell';
import { detectCapabilities } from '@core/capability';
import { runOnce, workerOrNull } from '@core/workers/once';
import { PURPOSES, makeQr, qrSvg, type QrPurpose } from '@core/qr/encode';
import { buildBulk, planBulk, readColumns, MAX_BULK, type BulkRequest, type BulkResult, type InputKind } from '@core/qr/bulk';
import copy from '../../catalogue/bulk-qr-generator/copy';

/**
 * Bulk QR Code Generator (English only; see src/catalogue).
 *
 * A list of links or a CSV in, one code per row, a ZIP out. The visitor picks
 * which column the codes hold and which names the files; the error
 * correction follows from "where will they be used?", as on the single QR
 * page. Drawing and zipping run in a worker.
 */

const KINDS: ReadonlyArray<{ value: InputKind; label: string }> = [
  { value: 'lines', label: 'One per line' },
  { value: 'csv', label: 'CSV with columns' },
];
const FORMATS: ReadonlyArray<{ value: 'png' | 'svg'; label: string }> = [
  { value: 'png', label: 'PNG' },
  { value: 'svg', label: 'SVG' },
];

const kb = (n: number) => (n < 1024 * 1024 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1024 / 1024).toFixed(2)} MB`);
const codes = (n: number) => `${n.toLocaleString('en')} ${n === 1 ? 'code' : 'codes'}`;

export default function Tool() {
  useSeo('bulk-qr-generator', copy);
  const caps = detectCapabilities();
  const canPng = caps.offscreenCanvas;

  const [text, setText] = createSignal('');
  const [fileName, setFileName] = createSignal('');
  const [kind, setKind] = createSignal<InputKind>('lines');
  const [content, setContent] = createSignal(0);
  const [nameCol, setNameCol] = createSignal<number | null>(null);
  const [purpose, setPurpose] = createSignal<QrPurpose>('everyday');
  const [format, setFormat] = createSignal<'png' | 'svg'>(canPng ? 'png' : 'svg');
  const [busy, setBusy] = createSignal(false);
  const [error, setError] = createSignal('');
  const [done, setDone] = createSignal<{ url: string; name: string; bytes: number; result: BulkResult } | null>(null);

  const release = () => {
    const d = done();
    if (d) URL.revokeObjectURL(d.url);
  };
  onCleanup(release);
  const invalidate = () => {
    release();
    setDone(null);
  };

  const table = createMemo(() => {
    if (!text().trim()) return { columns: null, problem: '' };
    try {
      return { columns: readColumns(text(), kind()), problem: '' };
    } catch (err) {
      return { columns: null, problem: err instanceof Error ? err.message : 'The list could not be read.' };
    }
  });

  const plan = createMemo(() => {
    const t = table().columns;
    if (!t) return { plan: null, problem: '' };
    const c = Math.min(content(), Math.max(0, t.columns.length - 1));
    const n = nameCol();
    try {
      return { plan: planBulk(t, { content: c, name: n !== null && n < t.columns.length ? n : null }), problem: '' };
    } catch (err) {
      return { plan: null, problem: err instanceof Error ? err.message : 'The list could not be read.' };
    }
  });

  /** The first code, drawn as the ZIP will draw it, so the setting can be judged before the wait. */
  const sample = createMemo(() => {
    const first = plan().plan?.jobs[0];
    if (!first) return null;
    try {
      return { name: first.name, svg: qrSvg(makeQr(first.text, purpose()).modules) };
    } catch {
      return null;
    }
  });

  function columnsFrom(t: string, k: InputKind) {
    // A CSV usually names its columns; guess the one holding links, and a short text column beside it for names.
    if (k !== 'csv') {
      setContent(0);
      setNameCol(null);
      return;
    }
    try {
      const cols = readColumns(t, 'csv');
      const first = cols.rows[0]?.cells ?? [];
      const link = first.findIndex((c) => /^(https?:|mailto:|tel:|WIFI:|BEGIN:VCARD)/i.test(c.trim()));
      const c = link >= 0 ? link : 0;
      setContent(c);
      const other = cols.columns.findIndex((_, i) => i !== c);
      setNameCol(other >= 0 ? other : null);
    } catch {
      setContent(0);
      setNameCol(null);
    }
  }

  async function openFile(e: Event & { currentTarget: HTMLInputElement }) {
    const file = e.currentTarget.files?.[0];
    e.currentTarget.value = '';
    if (!file) return;
    invalidate();
    setError('');
    const body = await file.text();
    const k: InputKind = /\.(csv|tsv)$/i.test(file.name) || /[,;\t]/.test(body.split(/\r?\n/, 1)[0] ?? '') ? 'csv' : 'lines';
    setFileName(file.name);
    setKind(k);
    setText(body);
    columnsFrom(body, k);
  }

  async function run() {
    const p = plan().plan;
    if (!p || p.jobs.length === 0) return;
    invalidate();
    setBusy(true);
    setError('');
    try {
      const request: BulkRequest = { jobs: p.jobs, purpose: purpose(), format: format() };
      const make = workerOrNull(() => new Worker(new URL('../../core/qr/bulk.worker.ts', import.meta.url), { type: 'module' }));
      const result = await runOnce<BulkRequest, BulkResult>(make, request, { fallback: buildBulk });
      const stem = fileName().replace(/\.[^.]+$/, '').trim();
      setDone({
        url: URL.createObjectURL(new Blob([result.zip as BlobPart], { type: 'application/zip' })),
        name: stem ? `${stem}-qr.zip` : 'qr-codes.zip',
        bytes: result.zip.byteLength,
        result,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The codes could not be made.');
    } finally {
      setBusy(false);
    }
  }

  const columnOptions = () => (table().columns?.columns ?? []).map((c, i) => ({ value: String(i), label: c }));

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="bulk-qr-generator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <div>
          <label class="mb-2 block text-sm font-medium" for="bulk-qr-file">
            Open a CSV or text file
          </label>
          <input
            id="bulk-qr-file"
            type="file"
            accept=".csv,.tsv,.txt,text/csv,text/plain"
            onChange={(e) => void openFile(e)}
            class="block w-full cursor-pointer rounded border border-border bg-surface p-2 text-sm text-fg file:me-3 file:cursor-pointer file:rounded file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-accent-fg"
          />
        </div>

        <div>
          <label class="mb-2 block text-sm font-medium" for="bulk-qr-text">
            Or paste the list
          </label>
          <textarea
            id="bulk-qr-text"
            rows={8}
            value={text()}
            spellcheck={false}
            placeholder={'https://example.com/table/1\nhttps://example.com/table/2\nhttps://example.com/table/3'}
            onInput={(e) => {
              invalidate();
              setText(e.currentTarget.value);
            }}
            class="box-border w-full rounded border border-border bg-bg p-3 font-mono text-sm text-fg"
          />
          <p class="mt-1 text-xs text-muted">Up to {MAX_BULK.toLocaleString('en')} codes at a time. Nothing you paste or open is uploaded.</p>
        </div>

        <Pills
          label="What is it?"
          options={KINDS}
          value={kind()}
          onChange={(k) => {
            invalidate();
            setKind(k);
            columnsFrom(text(), k);
          }}
        />

        <Show when={kind() === 'csv' && table().columns}>
          <div class="grid gap-4 sm:grid-cols-2">
            <SelectField id="bulk-qr-content" label="The codes hold" value={String(content())} options={columnOptions()} onChange={(v) => { invalidate(); setContent(Number(v)); }} />
            <SelectField
              id="bulk-qr-name"
              label="Name the files by"
              value={nameCol() === null ? 'row' : String(nameCol())}
              options={[{ value: 'row', label: 'Row number' }, ...columnOptions()]}
              onChange={(v) => {
                invalidate();
                setNameCol(v === 'row' ? null : Number(v));
              }}
            />
          </div>
        </Show>

        <Show when={table().problem || plan().problem}>
          <ErrorNote>{table().problem || plan().problem}</ErrorNote>
        </Show>

        <CalcModes label="Where will they be used?" value={purpose()} onChange={(p) => { invalidate(); setPurpose(p); }} options={PURPOSES} />

        <div>
          <Pills label="File type" options={FORMATS.filter((f) => f.value === 'svg' || canPng)} value={format()} onChange={(f) => { invalidate(); setFormat(f); }} />
          <p class="mt-2 text-xs text-muted">
            {canPng ? 'PNG works everywhere. SVG stays sharp at any print size and is what a printer or designer will ask for.' : 'This browser cannot draw PNG files in the background, so the codes come as SVG, which prints sharp at any size.'}
          </p>
        </div>

        <Show when={plan().plan}>
          {(p) => (
            <p class="rounded border border-border bg-surface p-3 text-sm text-fg" role="status">
              {codes(p().jobs.length)} to make
              <Show when={p().skipped.length > 0}>
                {', '}
                {p().skipped.length} {p().skipped.length === 1 ? 'row' : 'rows'} with nothing in that column left out (line {p().skipped.slice(0, 5).map((s) => s.line).join(', ')}
                {p().skipped.length > 5 ? ' and more' : ''})
              </Show>
              .
            </p>
          )}
        </Show>

        <Show when={sample()}>
          {(s) => (
            <figure class="m-0 flex items-center gap-4">
              <img src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(s().svg)}`} alt={`The first code, ${s().name}`} width="120" height="120" class="rounded border border-border" />
              <figcaption class="text-xs text-muted">
                The first code, saved as {s().name}.{format()}. Scan it with your phone before you print the whole batch.
              </figcaption>
            </figure>
          )}
        </Show>

        <Button onClick={() => void run()} disabled={busy() || !plan().plan || plan().plan!.jobs.length === 0}>
          {busy() ? 'Making the codes…' : 'Make the ZIP'}
        </Button>

        <Show when={error()}>
          <ErrorNote>{error()}</ErrorNote>
        </Show>

        <Show when={done()}>
          {(d) => (
            <div class="space-y-3">
              <p class="rounded border border-border bg-surface p-3 text-sm text-fg" role="status">
                {codes(d().result.made)} made, {kb(d().bytes)}.
                <Show when={d().result.failed.length > 0}> {d().result.failed.length} could not be made; they are listed below.</Show>
              </p>
              <Show when={d().result.failed.length > 0}>
                <ul class="list-none space-y-1 rounded border border-danger bg-danger-soft p-3 text-sm text-fg">
                  <For each={d().result.failed.slice(0, 20)}>
                    {(f) => (
                      <li>
                        Line {f.line} ({f.name}): {f.reason}
                      </li>
                    )}
                  </For>
                  <Show when={d().result.failed.length > 20}>
                    <li>And {d().result.failed.length - 20} more.</li>
                  </Show>
                </ul>
              </Show>
              <Show when={d().result.made > 0}>
                <a href={d().url} download={d().name} class="inline-flex min-h-11 items-center rounded bg-accent px-4 py-2 text-sm font-medium text-accent-fg no-underline">
                  Download ZIP ({kb(d().bytes)})
                </a>
              </Show>
            </div>
          )}
        </Show>
      </div>

      <ToolContent route="bulk-qr-generator" copy={copy} />
    </main>
  );
}
