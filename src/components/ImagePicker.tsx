import { createSignal, onCleanup, onMount, Show, type JSX } from 'solid-js';

/**
 * The image file field the single-image tools in this batch share (compare,
 * viewer, ASCII, redact, ICO, meme), styled and worded like image-crop's, plus
 * drop-anywhere on the page. Paste is left to each page (usePasteImages),
 * because the compare tool has two fields and must choose which one a paste fills.
 */

export const IMAGE_ACCEPT = 'image/*,.heic,.heif';

const isImageFile = (f: File) => f.type.startsWith('image/') || /\.(heic|heif)$/i.test(f.name);

export function ImagePicker(props: { id: string; label: string; onFile: (file: File) => void; hint?: JSX.Element; over?: boolean }) {
  return (
    <div class={`rounded border border-dashed p-4 ${props.over ? 'border-accent bg-accent-soft' : 'border-border bg-surface'}`}>
      <label class="mb-2 block text-sm font-medium" for={props.id}>
        {props.label}
      </label>
      <input
        id={props.id}
        type="file"
        accept={IMAGE_ACCEPT}
        onChange={(e) => {
          const f = e.currentTarget.files?.[0];
          e.currentTarget.value = '';
          if (f) props.onFile(f);
        }}
        class="box-border block w-full cursor-pointer rounded border border-border bg-bg p-2 text-sm text-fg file:me-3 file:cursor-pointer file:rounded file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-accent-fg"
      />
      <Show when={props.hint}>
        <p class="mt-2 text-xs text-muted">{props.hint}</p>
      </Show>
    </div>
  );
}

/**
 * Images dropped anywhere on the page. Returns whether a drag is over the
 * page, so the field can light up. Non-image files are ignored, not failed on.
 */
export function usePageDrop(onFiles: (files: File[]) => void): () => boolean {
  const [over, setOver] = createSignal(false);
  const dragOver = (e: DragEvent) => {
    if (!e.dataTransfer?.types.includes('Files')) return;
    e.preventDefault();
    setOver(true);
  };
  const leave = (e: DragEvent) => {
    if (e.relatedTarget === null) setOver(false);
  };
  const drop = (e: DragEvent) => {
    setOver(false);
    const files = Array.from(e.dataTransfer?.files ?? []).filter(isImageFile);
    if (files.length === 0) return;
    e.preventDefault();
    onFiles(files);
  };
  onMount(() => {
    document.addEventListener('dragover', dragOver);
    document.addEventListener('dragleave', leave);
    document.addEventListener('drop', drop);
  });
  onCleanup(() => {
    document.removeEventListener('dragover', dragOver);
    document.removeEventListener('dragleave', leave);
    document.removeEventListener('drop', drop);
  });
  return over;
}

/** Draw a decoded image to a new canvas, optionally scaled. */
export function canvasOf(source: CanvasImageSource, w: number, h: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('This browser could not make a drawing surface that large.');
  ctx.drawImage(source, 0, 0, w, h);
  return canvas;
}

/** A canvas as a Blob, rejecting rather than resolving null. */
export function blobOf(canvas: HTMLCanvasElement, type = 'image/png', quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('This browser could not encode the image.'))), type, quality),
  );
}
