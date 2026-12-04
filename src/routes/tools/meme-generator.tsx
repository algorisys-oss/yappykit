import { createEffect, createSignal, onCleanup, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { CheckField, FieldLabel, download } from '../../components/DesignControls';
import { ImagePicker, usePageDrop, blobOf } from '../../components/ImagePicker';
import { Preview } from '../previews/meme-generator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { usePasteImages } from '../../lib/paste';
import { decodeImage, type DecodedImage } from '@core/image/canvas-codec';
import { MEME_FONT, layoutCaption, linePositions, outlineWidth, sizeLimits } from '@core/image/meme/caption';
import copy from '../../catalogue/meme-generator/copy';

/** Longest side of the saved meme. Bigger only makes a file every chat app shrinks again. */
const MAX_SIDE = 2000;
/** Text may use this share of the width, leaving the outline room at the edges. */
const TEXT_WIDTH = 0.92;

/**
 * Meme Generator (English only; see src/catalogue). Top and bottom captions
 * in white with a black outline, as large as fits, drawn on a canvas at the
 * saved size so the preview is the download. No web font is loaded: Impact
 * where the system has it, and a heavy sans-serif where it does not.
 */
export default function Tool() {
  useSeo('meme-generator', copy);
  const [image, setImage] = createSignal<DecodedImage | null>(null);
  const [name, setName] = createSignal('');
  const [top, setTop] = createSignal('');
  const [bottom, setBottom] = createSignal('');
  const [caps, setCaps] = createSignal(true);
  const [size, setSize] = createSignal<{ w: number; h: number } | null>(null);
  const [error, setError] = createSignal('');
  let canvas: HTMLCanvasElement | undefined;
  onCleanup(() => image()?.close());

  async function accept(file: File) {
    setError('');
    try {
      const decoded = await decodeImage(file);
      image()?.close();
      setName(file.name);
      setImage(decoded);
    } catch {
      setError(`${file.name} could not be read as an image. It may be damaged, or in a format this browser cannot open.`);
    }
  }
  usePasteImages((files) => void accept(files[0]!));
  const over = usePageDrop((files) => void accept(files[0]!));

  createEffect(() => {
    const img = image();
    const t = caps() ? top().toUpperCase() : top();
    const b = caps() ? bottom().toUpperCase() : bottom();
    if (!img || !canvas) return;
    const k = Math.min(1, MAX_SIDE / Math.max(img.width, img.height));
    const w = Math.round(img.width * k);
    const h = Math.round(img.height * k);
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(img.bitmap, 0, 0, w, h);
    const measure = (text: string, px: number) => {
      ctx.font = `${px}px ${MEME_FONT}`;
      return ctx.measureText(text).width;
    };
    const limits = { ...sizeLimits(h), maxLines: 2 };
    for (const [text, where] of [
      [t, 'top'],
      [b, 'bottom'],
    ] as const) {
      const cap = layoutCaption(text, w * TEXT_WIDTH, measure, limits);
      if (cap.lines.length === 0) continue;
      ctx.font = `${cap.size}px ${MEME_FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.lineJoin = 'round';
      ctx.lineWidth = outlineWidth(cap.size);
      // White on black is the meme convention itself: this is the picture's content, not page chrome.
      ctx.strokeStyle = '#000';
      ctx.fillStyle = '#fff';
      linePositions(cap.lines.length, cap.size, h, where).forEach((y, i) => {
        ctx.strokeText(cap.lines[i]!, w / 2, y);
        ctx.fillText(cap.lines[i]!, w / 2, y);
      });
    }
    setSize({ w, h });
  });

  async function save() {
    if (!canvas) return;
    try {
      const blob = await blobOf(canvas, 'image/jpeg', 0.92);
      const stem = name().replace(/\.[^.]+$/, '') || 'meme';
      download(blob, `${stem}-meme.jpg`, 'image/jpeg');
    } catch {
      setError('The meme could not be saved in this browser.');
    }
  }

  const area = 'box-border block w-full resize-y rounded border border-border bg-bg p-2 text-sm text-fg';

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="meme-generator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <ImagePicker id="meme-generator-file" label="Image" over={over()} onFile={(f) => void accept(f)} hint="Or drop or paste an image. It stays on this device and is never uploaded." />
        <Show when={error()}>
          <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">{error()}</p>
        </Show>

        <div class="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
          <div>
            <FieldLabel for="meme-generator-top">Top text</FieldLabel>
            <textarea id="meme-generator-top" rows={2} value={top()} onInput={(e) => setTop(e.currentTarget.value)} class={area} />
          </div>
          <div>
            <FieldLabel for="meme-generator-bottom">Bottom text</FieldLabel>
            <textarea id="meme-generator-bottom" rows={2} value={bottom()} onInput={(e) => setBottom(e.currentTarget.value)} class={area} />
          </div>
        </div>
        <CheckField id="meme-generator-caps" label="Capital letters" checked={caps()} onChange={setCaps} />

        <div classList={{ hidden: !image() }} class="space-y-3">
          <canvas ref={canvas} role="img" aria-label="The meme, as it will be saved" class="block h-auto w-full rounded border border-border" />
          <Show when={size()}>
            {(s) => (
              <p class="m-0 text-sm text-muted" role="status">
                Meme: {s().w} × {s().h} px. Text shrinks to fit the width, and wraps onto a second line first.
              </p>
            )}
          </Show>
          <Button onClick={() => void save()}>Download the meme</Button>
        </div>
      </div>
      <ToolContent route="meme-generator" copy={copy} />
    </main>
  );
}
