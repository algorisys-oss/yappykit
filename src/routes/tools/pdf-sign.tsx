import { createEffect, createSignal, on, onCleanup, onMount, Show } from 'solid-js';
import { Button, SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { CheckField, GhostButton, SelectField, TextField } from '../../components/DesignControls';
import { PdfPicker, PageSurface, ItemPanel, runEdit, pagesText, type LoadedPdf } from '../../components/PdfMarkup';
import { Preview } from '../previews/pdf-sign';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { placeImage, INK, type ImageItem, type InkColor, type Item, type TextItem } from '@core/pdf/edit/model';
import { editedName, TEXT_LEADING, type EditResult } from '@core/pdf/edit/apply';
import { removeWhite, inkBounds, signDate, WHITE_THRESHOLD } from '@core/pdf/edit/signature';
import copy from '../../catalogue/pdf-sign/copy';

type Source = 'draw' | 'type' | 'upload';

/**
 * Typed signatures use handwriting faces many systems already have, then a
 * generic cursive. No web font is loaded, so the look depends on the device,
 * and the page says so.
 */
const STYLES = [
  { value: 'script', label: 'Script', font: '"Segoe Script", "Snell Roundhand", "Apple Chancery", "URW Chancery L", "Z003", cursive' },
  { value: 'brush', label: 'Brush', font: '"Brush Script MT", "Brush Script Std", "Lucida Handwriting", "Segoe Print", cursive' },
  { value: 'italic', label: 'Plain italic', font: 'italic "Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif' },
] as const;
type Style = (typeof STYLES)[number]['value'];

/** Longest side an uploaded picture is scaled to: a signature needs no more. */
const MAX_UPLOAD_SIDE = 1600;
/** Keys of the three marks this page places. */
const SIG = 1;
const NAME = 2;
const DATE = 3;

const css = (c: [number, number, number]) => `rgb(${c.map((v) => Math.round(v * 255)).join(' ')})`;
const kb = (n: number) => (n < 1024 * 1024 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1024 / 1024).toFixed(2)} MB`);

/** The part of a canvas that has ink on it, with a little room, as a PNG. */
async function cropToInk(src: HTMLCanvasElement): Promise<{ png: Uint8Array; width: number; height: number } | null> {
  const ctx = src.getContext('2d')!;
  const data = ctx.getImageData(0, 0, src.width, src.height);
  const b = inkBounds(data.data, src.width, src.height);
  if (!b) return null;
  const pad = 4;
  const out = document.createElement('canvas');
  out.width = b.w + pad * 2;
  out.height = b.h + pad * 2;
  out.getContext('2d')!.drawImage(src, b.x, b.y, b.w, b.h, pad, pad, b.w, b.h);
  const blob = await new Promise<Blob | null>((r) => out.toBlob(r, 'image/png'));
  if (!blob) return null;
  return { png: new Uint8Array(await blob.arrayBuffer()), width: out.width, height: out.height };
}

/**
 * Sign a PDF (English only; see src/catalogue). The signature becomes a PNG
 * with a transparent background, placed like any other mark (components/
 * PdfMarkup), with an optional printed name and date as text beneath it.
 */
export default function Tool() {
  useSeo('pdf-sign', copy);
  const [pdf, setPdf] = createSignal<LoadedPdf | null>(null);
  const [source, setSource] = createSignal<Source>('draw');
  const [ink, setInk] = createSignal<InkColor>('blue');
  const [typed, setTyped] = createSignal('');
  const [style, setStyle] = createSignal<Style>('script');
  const [upload, setUpload] = createSignal<ImageBitmap | null>(null);
  const [clearWhite, setClearWhite] = createSignal(true);
  const [drawn, setDrawn] = createSignal(false);
  const [sig, setSig] = createSignal<{ png: Uint8Array; url: string; aspect: number } | null>(null);
  const [items, setItems] = createSignal<Item[]>([]);
  const [page, setPage] = createSignal(0);
  const [selected, setSelected] = createSignal<number | null>(null);
  const [printedName, setPrintedName] = createSignal('');
  const [withDate, setWithDate] = createSignal(false);
  const [busy, setBusy] = createSignal(false);
  const [error, setError] = createSignal('');
  const [result, setResult] = createSignal<{ url: string; name: string; bytes: number; pages: number; missing: string[] } | null>(null);
  let pad!: HTMLCanvasElement;
  let typedCanvas!: HTMLCanvasElement;
  let uploadCanvas!: HTMLCanvasElement;
  let last: { x: number; y: number } | null = null;

  const clearResult = () => {
    const r = result();
    if (r) URL.revokeObjectURL(r.url);
    setResult(null);
  };
  onCleanup(() => {
    clearResult();
    const s = sig();
    if (s) URL.revokeObjectURL(s.url);
    upload()?.close();
  });

  const update = (next: Item[]) => {
    clearResult();
    setItems(next);
  };

  // ---- Draw ----
  const padRatio = () => Math.min(2, devicePixelRatio || 1);
  onMount(() => {
    const ratio = padRatio();
    pad.width = Math.round(pad.clientWidth * ratio) || 600;
    pad.height = Math.round(pad.clientHeight * ratio) || 200;
  });
  const padPoint = (e: PointerEvent) => {
    const b = pad.getBoundingClientRect();
    return { x: ((e.clientX - b.left) / b.width) * pad.width, y: ((e.clientY - b.top) / b.height) * pad.height };
  };
  const padStroke = (to: { x: number; y: number }) => {
    const ctx = pad.getContext('2d')!;
    ctx.strokeStyle = css(INK[ink()]);
    ctx.lineWidth = 2.5 * padRatio();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(last!.x, last!.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    last = to;
  };
  const clearPad = () => {
    pad.getContext('2d')!.clearRect(0, 0, pad.width, pad.height);
    setDrawn(false);
  };

  // ---- Type ----
  createEffect(
    on([typed, style, ink, source], () => {
      if (source() !== 'type') return;
      const ctx = typedCanvas.getContext('2d')!;
      typedCanvas.width = 1200;
      typedCanvas.height = 260;
      ctx.clearRect(0, 0, typedCanvas.width, typedCanvas.height);
      const font = STYLES.find((s) => s.value === style())!.font;
      let size = 120;
      ctx.font = `${size}px ${font}`;
      // Shrink a long name to fit rather than cutting it off.
      const w = ctx.measureText(typed()).width;
      if (w > typedCanvas.width - 40) size = Math.floor((size * (typedCanvas.width - 40)) / w);
      ctx.font = font.startsWith('italic') ? `italic ${size}px ${font.slice(7)}` : `${size}px ${font}`;
      ctx.fillStyle = css(INK[ink()]);
      ctx.textBaseline = 'middle';
      ctx.fillText(typed(), 20, typedCanvas.height / 2);
    }),
  );

  // ---- Upload ----
  async function pickImage(e: Event & { currentTarget: HTMLInputElement }) {
    const f = e.currentTarget.files?.[0];
    e.currentTarget.value = '';
    if (!f) return;
    setError('');
    try {
      upload()?.close();
      setUpload(await createImageBitmap(f));
    } catch {
      setError(`${f.name} could not be read as an image. Use a PNG or JPEG.`);
    }
  }
  createEffect(
    on([upload, clearWhite, source], () => {
      const img = upload();
      if (!img || source() !== 'upload') return;
      const k = Math.min(1, MAX_UPLOAD_SIDE / Math.max(img.width, img.height));
      uploadCanvas.width = Math.max(1, Math.round(img.width * k));
      uploadCanvas.height = Math.max(1, Math.round(img.height * k));
      const ctx = uploadCanvas.getContext('2d', { willReadFrequently: true })!;
      ctx.clearRect(0, 0, uploadCanvas.width, uploadCanvas.height);
      ctx.drawImage(img, 0, 0, uploadCanvas.width, uploadCanvas.height);
      if (clearWhite()) {
        const data = ctx.getImageData(0, 0, uploadCanvas.width, uploadCanvas.height);
        removeWhite(data.data, WHITE_THRESHOLD);
        ctx.putImageData(data, 0, 0);
      }
    }),
  );

  const ready = () => (source() === 'draw' ? drawn() : source() === 'type' ? typed().trim() !== '' : upload() !== null);

  // ---- Placing ----
  const pageSize = () => pdf()!.sizes[page()]!;
  const sigItem = () => items().find((it) => it.id === SIG) as ImageItem | undefined;

  /** The name and date sit under the signature, one line each, when first added. */
  const textBelow = (id: number, text: string, row: number, under = sigItem()?.rect): TextItem => {
    const s = under ?? { x: 0.55, y: 0.75, w: 0.3, h: 0.06 };
    const lineH = (11 * TEXT_LEADING) / pageSize().height;
    const y = Math.min(1 - lineH, s.y + s.h + 0.004 + row * lineH);
    return { id, page: page(), kind: 'text', rect: { x: s.x, y, w: Math.max(0.2, Math.min(1 - s.x, s.w)), h: lineH }, text, size: 11, color: 'black' };
  };

  async function place() {
    setError('');
    const canvas = source() === 'draw' ? pad : source() === 'type' ? typedCanvas : uploadCanvas;
    const out = await cropToInk(canvas);
    if (!out) {
      setError(source() === 'upload' ? 'Nothing is left of this picture once the white background is removed. Turn off Remove the white background, or use a darker picture.' : 'There is no signature to place yet.');
      return;
    }
    const old = sig();
    if (old) URL.revokeObjectURL(old.url);
    const aspect = out.height / out.width;
    setSig({ png: out.png, url: URL.createObjectURL(new Blob([out.png as BlobPart], { type: 'image/png' })), aspect });
    const prev = sigItem();
    const size = pageSize();
    let rect = placeImage(aspect, 0.3, size.width, size.height);
    if (prev) {
      // A replaced signature keeps its place and width.
      const h = (prev.rect.w * aspect * size.width) / size.height;
      rect = { x: prev.rect.x, y: Math.min(prev.rect.y, 1 - h), w: prev.rect.w, h };
    } else {
      rect = { ...rect, x: Math.min(0.6, 1 - rect.w), y: Math.min(0.75, 1 - rect.h - 0.06) };
    }
    const item: ImageItem = { id: SIG, page: page(), kind: 'image', rect, image: 'sig' };
    // The name and date hang under the signature, so a taller or shorter replacement moves them with its bottom edge.
    // A name or date typed before the first signature was placed goes under it now.
    const dy = prev ? rect.y + rect.h - (prev.rect.y + prev.rect.h) : 0;
    const hasName = items().some((it) => it.id === NAME);
    const follow = (it: Item): Item => {
      if (it.kind !== 'text' || (it.id !== NAME && it.id !== DATE)) return it;
      if (!prev) return textBelow(it.id, it.text, it.id === DATE && hasName ? 1 : 0, rect);
      return { ...it, rect: { ...it.rect, y: Math.min(1 - it.rect.h, Math.max(0, it.rect.y + dy)) } };
    };
    update([...items().filter((it) => it.id !== SIG).map(follow), item]);
    setSelected(SIG);
  }

  createEffect(
    on(printedName, (name) => {
      const has = items().find((it) => it.id === NAME) as TextItem | undefined;
      if (name.trim() === '') return has && update(items().filter((it) => it.id !== NAME));
      update(has ? items().map((it) => (it.id === NAME ? { ...has, text: name } : it)) : [...items(), textBelow(NAME, name, 0)]);
    }, { defer: true }),
  );
  createEffect(
    on(withDate, (on_) => {
      const has = items().some((it) => it.id === DATE);
      if (!on_) return has && update(items().filter((it) => it.id !== DATE));
      if (!has) update([...items(), textBelow(DATE, signDate(new Date()), printedName().trim() ? 1 : 0)]);
    }, { defer: true }),
  );

  const movePage = (p: number) => {
    setPage(p);
    update(items().map((it) => ({ ...it, page: p })));
  };

  async function sign() {
    const p = pdf();
    const s = sig();
    if (!p || !s || !sigItem()) return;
    clearResult();
    setBusy(true);
    setError('');
    try {
      const out = await runEdit<EditResult>({ op: 'apply', bytes: p.bytes.slice(), items: items(), images: { sig: s.png } });
      setResult({
        url: URL.createObjectURL(new Blob([out.bytes as BlobPart], { type: 'application/pdf' })),
        name: editedName(p.name, 'pdf-sign'),
        bytes: out.bytes.byteLength,
        pages: out.pages,
        missing: out.missing,
      });
    } catch {
      setError('The PDF could not be signed. It may be damaged, or too large for this device.');
    } finally {
      setBusy(false);
    }
  }

  const selectedItem = () => items().find((it) => it.id === selected()) ?? null;

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="pdf-sign" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <PdfPicker
          id="pdf-sign-file"
          source={pdf()}
          onLoad={(p) => {
            clearResult();
            setPdf(p);
            setPage(0);
            setItems([]);
            setSelected(null);
            setPrintedName('');
            setWithDate(false);
          }}
        />

        <p class="m-0 rounded border border-border bg-surface p-3 text-sm text-fg" role="note">
          This adds a picture of your signature, the same as signing a printout and scanning it. It is not a certificate-based digital signature: it does not prove who signed, and it does not show
          whether the file was changed afterwards. Where a contract, a tender or a government form asks for a digital or qualified electronic signature, use the signing service it names.
        </p>

        <section class="space-y-4" aria-labelledby="pdf-sign-sig">
          <h2 id="pdf-sign-sig" class="m-0 text-base font-bold">
            Your signature
          </h2>
          <div class="flex flex-wrap gap-4">
            <SegmentedControl
              aria-label="Signature from"
              options={[
                { value: 'draw' as const, label: 'Draw' },
                { value: 'type' as const, label: 'Type' },
                { value: 'upload' as const, label: 'Upload' },
              ]}
              value={source()}
              onChange={setSource}
            />
            <Show when={source() !== 'upload'}>
              <SegmentedControl
                aria-label="Ink"
                options={[
                  { value: 'blue' as const, label: 'Blue ink' },
                  { value: 'black' as const, label: 'Black ink' },
                ]}
                value={ink()}
                onChange={setInk}
              />
            </Show>
          </div>

          <div hidden={source() !== 'draw'} class="space-y-2">
            {/* The pad stays white in both themes: it stands for paper, and the ink colour is what goes into the PDF. */}
            <canvas
              ref={pad}
              aria-label="Signature pad. Draw your signature with a mouse, pen or finger."
              onPointerDown={(e) => {
                e.preventDefault();
                pad.setPointerCapture(e.pointerId);
                last = padPoint(e);
                padStroke({ x: last.x + 0.01, y: last.y });
                setDrawn(true);
              }}
              onPointerMove={(e) => last && padStroke(padPoint(e))}
              onPointerUp={() => (last = null)}
              onPointerCancel={() => (last = null)}
              class="block h-44 w-full cursor-crosshair touch-none rounded border border-border"
              style={{ background: '#fff' }}
            />
            <div class="flex flex-wrap items-center gap-3">
              <GhostButton onClick={clearPad}>Clear</GhostButton>
              <span class="text-xs text-muted">Sign large: the signature is cropped and scaled down to fit the page.</span>
            </div>
          </div>

          <div hidden={source() !== 'type'} class="space-y-3">
            <div class="grid gap-3 sm:grid-cols-2">
              <TextField id="pdf-sign-typed" label="Your name" value={typed()} onInput={setTyped} placeholder="Ada Example" />
              <SelectField id="pdf-sign-style" label="Style" value={style()} options={STYLES.map((s) => ({ value: s.value, label: s.label }))} onChange={setStyle} />
            </div>
            <canvas ref={typedCanvas} aria-label="Your typed signature" class="block h-auto w-full rounded border border-border" style={{ background: '#fff' }} />
            <p class="m-0 text-xs text-muted">The handwriting style comes from fonts already on this device, so it can look different on another computer. The PDF keeps the picture you see here.</p>
          </div>

          <div hidden={source() !== 'upload'} class="space-y-3">
            <div>
              <label class="mb-2 block text-sm font-medium" for="pdf-sign-image">
                Signature image
              </label>
              <input
                id="pdf-sign-image"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => void pickImage(e)}
                class="box-border block w-full cursor-pointer rounded border border-border bg-surface p-2 text-sm text-fg file:me-3 file:cursor-pointer file:rounded file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-accent-fg"
              />
              <p class="mt-2 text-xs text-muted">A PNG with a transparent background is placed as it is. For a photo of ink on paper, use flat, even light.</p>
            </div>
            <CheckField id="pdf-sign-white" label="Remove the white background" checked={clearWhite()} onChange={setClearWhite} />
            <Show when={upload()}>
              {/* A checked pattern shows which parts became transparent. */}
              <canvas
                ref={uploadCanvas}
                aria-label="Your signature image as it will be placed"
                class="block h-auto max-h-48 max-w-full rounded border border-border"
                style={{ background: 'repeating-conic-gradient(var(--zen-color-border) 0% 25%, #fff 0% 50%) 0 0 / 16px 16px' }}
              />
            </Show>
          </div>
        </section>

        <Show when={pdf()}>
          {(p) => (
            <section class="space-y-4" aria-labelledby="pdf-sign-place">
              <h2 id="pdf-sign-place" class="m-0 text-base font-bold">
                Place it
              </h2>
              <div class="flex flex-wrap items-end gap-4">
                <Button onClick={() => void place()} disabled={!ready()}>
                  {sig() ? 'Replace the signature' : 'Place signature'}
                </Button>
                <div>
                  <label class="block text-sm font-medium" for="pdf-sign-page">
                    Page
                  </label>
                  <select
                    id="pdf-sign-page"
                    value={page()}
                    onChange={(e) => movePage(Number(e.currentTarget.value))}
                    class="mt-1 box-border block min-h-11 rounded border border-border bg-bg px-3 text-sm text-fg"
                  >
                    {p().sizes.map((_, i) => (
                      <option value={i}>Page {i + 1}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div class="grid gap-3 sm:grid-cols-2">
                <TextField id="pdf-sign-name" label="Printed name (optional)" value={printedName()} onInput={setPrintedName} />
                <div class="flex items-end">
                  <CheckField id="pdf-sign-date" label={`Add the date (${signDate(new Date())})`} checked={withDate()} onChange={setWithDate} />
                </div>
              </div>
              <p class="m-0 text-xs text-muted">
                Drag the signature where it belongs, and its corner to resize it. With the keyboard: Tab to it, then arrow keys move it and Shift with an arrow resizes it. Or type its position below.
              </p>
              <PageSurface
                pdf={p()}
                page={page()}
                items={items()}
                selected={selected()}
                tool="select"
                color="black"
                images={sig() ? { sig: sig()!.url } : {}}
                nextId={() => 0}
                onSelect={setSelected}
                onChange={(next) => update(next)}
              />
              <Show when={selectedItem()}>
                {(it) => (
                  <ItemPanel
                    item={it()}
                    pageSize={p().sizes[it().page]!}
                    onChange={(next) => {
                      update(items().map((x) => (x.id === next.id ? next : x)));
                      if (next.id === NAME && next.kind === 'text') setPrintedName(next.text);
                    }}
                    onRemove={() => {
                      const id = it().id;
                      update(items().filter((x) => x.id !== id));
                      setSelected(null);
                      if (id === NAME) setPrintedName('');
                      if (id === DATE) setWithDate(false);
                      if (id === SIG) setSig(null);
                    }}
                  />
                )}
              </Show>

              <Show when={error()}>
                <p class="m-0 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
                  {error()}
                </p>
              </Show>

              <Button onClick={() => void sign()} disabled={busy() || !sigItem()}>
                {busy() ? 'Signing…' : 'Sign the PDF'}
              </Button>

              <Show when={result()}>
                {(r) => (
                  <div class="space-y-3">
                    <p class="m-0 rounded border border-success bg-success-soft p-3 text-sm text-fg" role="status">
                      Signed on page {page() + 1}. {pagesText(r().pages)}, {kb(r().bytes)}.
                    </p>
                    <Show when={r().missing.length > 0}>
                      <p class="m-0 rounded border border-warning bg-warning-soft p-3 text-sm text-fg" role="note">
                        The PDF’s built-in font cannot draw {r().missing.map((c) => `“${c}”`).join(' ')}, so the name shows “?” there.
                      </p>
                    </Show>
                    <a href={r().url} download={r().name} class="inline-flex min-h-11 items-center rounded bg-accent px-4 text-sm font-medium text-accent-fg no-underline">
                      Download {r().name}
                    </a>
                  </div>
                )}
              </Show>
            </section>
          )}
        </Show>

        <Show when={!pdf() && error()}>
          <p class="m-0 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
            {error()}
          </p>
        </Show>
      </div>
      <ToolContent route="pdf-sign" copy={copy} />
    </main>
  );
}
