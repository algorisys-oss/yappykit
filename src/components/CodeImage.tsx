import { createMemo, createSignal, Show } from 'solid-js';
import { Button } from '../lib/zen';
import { GhostButton, download } from './DesignControls';

/**
 * A QR code or barcode drawn from its SVG text, with SVG and PNG downloads.
 * Shared by the QR and barcode tools.
 *
 * The SVG is shown through an <img> from a data URL rather than injected as
 * markup: the text a visitor typed is inside it, and an image cannot run it.
 * The PNG is that same SVG rasterised at a whole number of pixels per module,
 * so every bar edge falls on a pixel edge and the file stays sharp.
 *
 * Imports zen, so only tool routes may import it.
 */

/** About this wide in pixels: enough for a 300 dpi print around 8 cm across. */
const PNG_TARGET = 1000;

function viewBoxOf(svg: string): { w: number; h: number } {
  const m = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg);
  return { w: Number(m?.[1] ?? 100), h: Number(m?.[2] ?? 100) };
}

/** Pixels per module for the PNG: whole, at least 2, and the image near PNG_TARGET wide. */
function pngScale(units: number): number {
  return Math.max(2, Math.round(PNG_TARGET / units));
}

async function svgToPng(svg: string, scale: number): Promise<Blob> {
  const { w, h } = viewBoxOf(svg);
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('The PNG could not be drawn in this browser. The SVG download still works.'));
      el.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('The PNG could not be drawn in this browser. The SVG download still works.');
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('The PNG could not be made. The SVG download still works.'))), 'image/png'),
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}

export default function CodeImage(props: {
  svg: string;
  /** Says what the code holds, for screen readers. */
  alt: string;
  /** File name without the extension. */
  name: string;
  /** Narrow codes (QR) look better shown smaller than wide ones (barcodes). */
  maxWidth?: string;
}) {
  const [error, setError] = createSignal('');
  const [busy, setBusy] = createSignal(false);
  const src = createMemo(() => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(props.svg)}`);
  const box = createMemo(() => viewBoxOf(props.svg));
  const scale = () => pngScale(box().w);

  async function savePng() {
    setError('');
    setBusy(true);
    try {
      download(await svgToPng(props.svg, scale()), `${props.name}.png`, 'image/png');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The PNG could not be made.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div class="space-y-3">
      <div class="rounded border border-border bg-surface p-4">
        <img src={src()} alt={props.alt} class="mx-auto block h-auto w-full" style={{ 'max-width': props.maxWidth ?? '20rem' }} />
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <Button onClick={() => download(props.svg, `${props.name}.svg`, 'image/svg+xml')}>Download SVG</Button>
        <GhostButton onClick={() => void savePng()} disabled={busy()}>
          Download PNG
        </GhostButton>
        <span class="text-xs text-muted">
          PNG: {Math.round(box().w * scale())} x {Math.round(box().h * scale())} pixels. SVG stays sharp at any size.
        </span>
      </div>
      <Show when={error()}>
        <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
          {error()}
        </p>
      </Show>
    </div>
  );
}
