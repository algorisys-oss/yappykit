import { createEffect, createMemo, createSignal, on, onCleanup, Show } from 'solid-js';
import { Button, SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import ToolContent from '../tool-content';
import { ImagePicker, usePageDrop } from '../../components/ImagePicker';
import { CheckField, RangeField, SelectField, download } from '../../components/DesignControls';
import { Preview } from '../previews/photo-date-stamp';
import { useSeo } from '../../lib/seo';
import { usePasteImages } from '../../lib/paste';
import { decodeImage, type DecodedImage } from '@core/image/canvas-codec';
import { readTakenDate } from '@core/metadata/read';
import { checkSize, effectFileName, outputFormatFor, type EffectOutput } from '@core/image/pixels/plan';
import { STAMP_FORMATS, advanceOf, segmentsFor, stampLayout, stampText, type StampCorner, type StampOrder } from '@core/photo/date-stamp';
import copy from '../../catalogue/photo-date-stamp/copy';

/**
 * Add Date Stamp to Photo (English only; see src/catalogue).
 *
 * The date comes from the photo's own EXIF capture date when it has one, else
 * from the file, and the page says which. The stamp is painted on a canvas
 * the size of the photo; the ink colours are what is painted into the
 * picture, so they are fixed values, not theme tokens.
 */
const INKS = [
  { value: 'orange', label: 'Orange', hex: '#ff8a2a' },
  { value: 'red', label: 'Red', hex: '#ff4a2a' },
  { value: 'yellow', label: 'Yellow', hex: '#ffd23a' },
] as const;
type Ink = (typeof INKS)[number]['value'];

const CORNERS: { value: StampCorner; label: string }[] = [
  { value: 'bottom-right', label: 'Bottom right' },
  { value: 'bottom-left', label: 'Bottom left' },
  { value: 'top-right', label: 'Top right' },
  { value: 'top-left', label: 'Top left' },
];

const PREVIEW_SIDE = 900;
const QUALITY = 0.92;

/** "2026-12-03T09:05" for a datetime-local field, in local time. */
const toLocalInput = (d: Date) => {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

/** Seven-segment glyphs, each segment a stroke from one corner of the digit box to another. */
function drawText(ctx: CanvasRenderingContext2D, text: string, x0: number, y: number, dh: number) {
  const dw = dh * 0.5, gap = dh * 0.06, half = dh / 2;
  const seg: Record<string, [number, number, number, number]> = {
    a: [gap, 0, dw - gap, 0], b: [dw, gap, dw, half - gap], c: [dw, half + gap, dw, dh - gap], d: [gap, dh, dw - gap, dh],
    e: [0, half + gap, 0, dh - gap], f: [0, gap, 0, half - gap], g: [gap, half, dw - gap, half],
  };
  let x = x0;
  for (const ch of text) {
    for (const s of segmentsFor(ch)) {
      ctx.beginPath();
      if (s === 'apos') {
        ctx.moveTo(x + dh * 0.12, y); ctx.lineTo(x + dh * 0.06, y + dh * 0.28); ctx.stroke();
      } else if (s.startsWith('dot')) {
        ctx.arc(x + dh * 0.1, y + dh * (s === 'dot-top' ? 0.3 : 0.75), ctx.lineWidth * 0.6, 0, Math.PI * 2); ctx.fill();
      } else {
        const [ax, ay, bx, by] = seg[s]!;
        // A slight forward lean, as the camera's LED digits had.
        const lean = (yy: number) => (dh - yy) * 0.08;
        ctx.moveTo(x + ax + lean(ay), y + ay); ctx.lineTo(x + bx + lean(by), y + by); ctx.stroke();
      }
    }
    x += advanceOf(ch) * dh;
  }
}

function paintStamp(ctx: CanvasRenderingContext2D, w: number, h: number, text: string, opt: { corner: StampCorner; size: number; ink: string }) {
  const l = stampLayout(w, h, text, opt);
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(1, l.digitHeight * 0.13);
  ctx.strokeStyle = ctx.fillStyle = opt.ink;
  // The glow of light burned through film, then the crisp digits on top.
  ctx.shadowColor = opt.ink;
  ctx.shadowBlur = l.digitHeight * 0.45;
  ctx.globalAlpha = 0.55;
  drawText(ctx, text, l.x, l.y, l.digitHeight);
  ctx.shadowBlur = l.digitHeight * 0.12;
  ctx.globalAlpha = 0.95;
  drawText(ctx, text, l.x, l.y, l.digitHeight);
  ctx.restore();
}

export default function Tool() {
  useSeo('photo-date-stamp', copy);
  const [image, setImage] = createSignal<DecodedImage | null>(null);
  const [file, setFile] = createSignal<File | null>(null);
  const [date, setDate] = createSignal<Date | null>(null);
  const [dateFrom, setDateFrom] = createSignal<'exif' | 'file' | 'you'>('file');
  const [order, setOrder] = createSignal<StampOrder>('ymd');
  const [withTime, setWithTime] = createSignal(false);
  const [corner, setCorner] = createSignal<StampCorner>('bottom-right');
  const [size, setSize] = createSignal(4);
  const [ink, setInk] = createSignal<Ink>('orange');
  const [error, setError] = createSignal('');
  const [busy, setBusy] = createSignal(false);
  const [saved, setSaved] = createSignal('');
  let canvas: HTMLCanvasElement | undefined;

  onCleanup(() => image()?.close());
  const over = usePageDrop((files) => void accept(files[0]!));
  usePasteImages((files) => void accept(files[0]!));

  async function accept(f: File) {
    setError('');
    setSaved('');
    image()?.close();
    setImage(null);
    setBusy(true);
    try {
      const img = await decodeImage(f);
      const refusal = checkSize(img.width, img.height);
      if (refusal) { img.close(); setError(refusal); return; }
      const taken = await readTakenDate(f);
      setDate(taken ?? new Date(f.lastModified));
      setDateFrom(taken ? 'exif' : 'file');
      setFile(f);
      setImage(img);
    } catch {
      setError('This file could not be read as an image. Try a JPEG, PNG, WebP or HEIC photo.');
    } finally {
      setBusy(false);
    }
  }

  const text = createMemo(() => (date() ? stampText(date()!, order(), withTime()) : ''));
  const inkHex = () => INKS.find((i) => i.value === ink())!.hex;
  const opts = () => ({ corner: corner(), size: size(), ink: inkHex() });

  createEffect(() => {
    const img = image();
    if (!img || !canvas) return;
    const scale = Math.min(1, PREVIEW_SIDE / Math.max(img.width, img.height));
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(img.bitmap, 0, 0, canvas.width, canvas.height);
    paintStamp(ctx, canvas.width, canvas.height, text(), opts());
  });
  createEffect(on([text, corner, size, ink], () => setSaved(''), { defer: true }));

  async function save() {
    const img = image(), f = file();
    if (!img || !f) return;
    setBusy(true);
    try {
      const out = document.createElement('canvas');
      out.width = img.width;
      out.height = img.height;
      const ctx = out.getContext('2d');
      if (!ctx) throw new Error('no context');
      ctx.drawImage(img.bitmap, 0, 0);
      paintStamp(ctx, img.width, img.height, text(), opts());
      let format: EffectOutput = outputFormatFor(f.type);
      let blob = await new Promise<Blob | null>((r) => out.toBlob(r, format, QUALITY));
      if (blob && blob.type !== format) format = 'image/png';
      if (!blob) blob = await new Promise<Blob | null>((r) => out.toBlob(r, 'image/png'));
      out.width = out.height = 0;
      if (!blob) throw new Error('encode');
      const name = effectFileName(f.name, 'dated', blob.type === 'image/png' ? 'image/png' : format);
      download(blob, name, blob.type);
      setSaved(`Saved ${name}, ${img.width} × ${img.height} pixels. The photo's other metadata is not copied into the new file.`);
    } catch {
      setError('The stamped photo could not be saved. A very large photo may be too big for this browser; try a smaller one.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main class="mx-auto max-w-4xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="photo-date-stamp" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8 space-y-6">
        <ImagePicker id="stamp-file" label="Your photo" onFile={(f) => void accept(f)} over={over()} hint="Or paste or drop a photo anywhere on the page. It is read on this device and never uploaded." />
        <Show when={error()}>
          <p role="alert" class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg">{error()}</p>
        </Show>
        <Show when={busy() && !image()}>
          <p class="text-sm text-muted">Reading the photo…</p>
        </Show>
        <Show when={image()}>
          <div class="grid gap-6 md:grid-cols-[18rem_1fr]">
            <div class="space-y-4">
              <div>
                <label class="mb-1 block text-sm font-medium" for="stamp-date">Date on the stamp</label>
                <input
                  id="stamp-date"
                  type="datetime-local"
                  value={date() ? toLocalInput(date()!) : ''}
                  onInput={(e) => {
                    const d = new Date(e.currentTarget.value);
                    if (!Number.isNaN(d.getTime())) { setDate(d); setDateFrom('you'); }
                  }}
                  class="box-border min-h-11 w-full rounded border border-border bg-bg px-3 text-sm text-fg"
                />
                <p class="mt-1 text-xs text-muted" data-testid="stamp-date-source">
                  {dateFrom() === 'exif' ? 'From the photo: the date the camera recorded when it was taken.' : dateFrom() === 'file' ? "This photo has no capture date inside it, so this is the file's date, which may be when it was copied or saved. Change it if it is wrong." : 'The date you set.'}
                </p>
              </div>
              <div>
                <p class="mb-1 text-sm font-medium">Style</p>
                <SegmentedControl aria-label="Date style" value={order()} onChange={(v: string) => { setOrder(v as StampOrder); }} options={STAMP_FORMATS} />
              </div>
              <CheckField id="stamp-time" label="Add the time" checked={withTime()} onChange={setWithTime} />
              <SelectField id="stamp-corner" label="Corner" value={corner()} options={CORNERS} onChange={setCorner} />
              <RangeField id="stamp-size" label="Size, % of the short side" value={size()} min={2} max={8} step={0.5} unit="%" onChange={setSize} />
              <SelectField id="stamp-ink" label="Colour" value={ink()} options={INKS} onChange={setInk} />
              <Button onClick={() => void save()} disabled={busy()}>Download stamped photo</Button>
              <Show when={saved()}>
                <p role="status" class="text-sm text-fg">{saved()}</p>
              </Show>
            </div>
            <div>
              <canvas ref={canvas} class="block h-auto max-w-full rounded border border-border" aria-label={`Your photo with the date stamp ${text()}`} role="img" />
              <p class="mt-2 text-xs text-muted">Preview. The download is full size, in the photo's own format.</p>
            </div>
          </div>
        </Show>
      </div>
      <ToolContent route="photo-date-stamp" copy={copy} />
    </main>
  );
}
