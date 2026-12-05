import { createEffect, createSignal, onCleanup, onMount, Show, untrack, type JSX } from 'solid-js';
import { deviceScale } from '@core/pdf/view/zoom';
import { drawPage, type PdfDoc, type PageSize } from '@core/pdf/view/pdfjs';

/**
 * The PDF viewer tools' shared parts: one lazily drawn page, and the file box.
 *
 * A page holds a canvas only while it is on screen or close to it. Scrolled
 * well away, its canvas is shrunk to nothing and dropped, so a 300-page
 * document costs the few pages in view, not 300 bitmaps. The placeholder keeps
 * the page's size, so the scroll position does not jump as pages come and go.
 *
 * The canvas is drawn at the zoom times the screen's pixel ratio, capped by
 * core/pdf/view/zoom's deviceScale, then shown at the zoom's CSS size, so text
 * is sharp on a high density screen without an unbounded bitmap.
 */
export function PdfPage(props: {
  doc: PdfDoc;
  /** 1-based page number. */
  n: number;
  size: PageSize;
  /** CSS pixels per PDF point. */
  cssScale: number;
  /** The scrolling box the page sits in; the viewport when absent. */
  root?: HTMLElement;
  /** Draw at once instead of waiting to be scrolled near. */
  eager?: boolean;
  /** Drawn over the page, in CSS pixels from its top left (search hits, a selection). */
  children?: JSX.Element;
  ref?: (el: HTMLDivElement) => void;
  onPointerDown?: (e: PointerEvent) => void;
  onPointerMove?: (e: PointerEvent) => void;
  onPointerUp?: (e: PointerEvent) => void;
}) {
  let box!: HTMLDivElement;
  const [near, setNear] = createSignal(props.eager ?? false);
  const [canvas, setCanvas] = createSignal<HTMLCanvasElement | null>(null);
  const [failed, setFailed] = createSignal(false);

  onMount(() => {
    if (props.eager || typeof IntersectionObserver === 'undefined') {
      setNear(true);
      return;
    }
    // A screen's height of margin above and below: pages are drawn just before
    // they scroll in and released only once they are well out of sight.
    const io = new IntersectionObserver((entries) => setNear(entries.some((e) => e.isIntersecting)), {
      root: props.root ?? null,
      rootMargin: '100% 0px',
    });
    io.observe(box);
    onCleanup(() => io.disconnect());
  });

  const release = (c: HTMLCanvasElement | null) => {
    if (!c) return;
    c.width = 0;
    c.height = 0;
  };

  createEffect(() => {
    const doc = props.doc;
    const n = props.n;
    const { width, height } = props.size;
    const css = props.cssScale;
    if (!near()) {
      release(untrack(canvas));
      setCanvas(null);
      return;
    }
    const scale = deviceScale(css, window.devicePixelRatio || 1, width, height);
    const next = document.createElement('canvas');
    next.width = Math.max(1, Math.round(width * scale));
    next.height = Math.max(1, Math.round(height * scale));
    next.className = 'block h-full w-full';
    next.setAttribute('aria-hidden', 'true');
    const drawing = drawPage(doc, n, next, scale);
    let live = true;
    // The old canvas stays up until the new one is ready, so zooming does not flash blank.
    drawing.promise.then(
      () => {
        if (!live) return release(next);
        setFailed(false);
        const old = canvas();
        setCanvas(next);
        if (old !== next) release(old);
      },
      () => {
        release(next);
        if (live) setFailed(true);
      },
    );
    onCleanup(() => {
      live = false;
      drawing.cancel();
    });
  });

  onCleanup(() => release(canvas()));

  return (
    <div
      ref={(el) => {
        box = el;
        props.ref?.(el);
      }}
      data-page={props.n}
      role="img"
      aria-label={`Page ${props.n}`}
      class="relative mx-auto max-w-none select-none overflow-hidden bg-surface shadow-sm ring-1 ring-border"
      style={{ width: `${props.size.width * props.cssScale}px`, height: `${props.size.height * props.cssScale}px` }}
      onPointerDown={props.onPointerDown}
      onPointerMove={props.onPointerMove}
      onPointerUp={props.onPointerUp}
    >
      {canvas()}
      <Show when={failed()}>
        <p class="absolute inset-0 m-0 grid place-items-center p-4 text-center text-sm text-muted">This page could not be drawn.</p>
      </Show>
      {props.children}
    </div>
  );
}

const fileClass =
  'box-border block w-full cursor-pointer rounded border border-border bg-surface p-2 text-sm text-fg file:me-3 file:cursor-pointer file:rounded file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-accent-fg';

/** The file box every PDF viewer tool opens with. */
export function PdfFileInput(props: { id: string; label?: string; onFile: (f: File) => void; hint?: string }) {
  return (
    <div>
      <label class="mb-2 block text-sm font-medium" for={props.id}>
        {props.label ?? 'Choose a PDF'}
      </label>
      <input
        id={props.id}
        type="file"
        accept="application/pdf,.pdf"
        onChange={(e) => {
          const f = e.currentTarget.files?.[0];
          e.currentTarget.value = '';
          if (f) props.onFile(f);
        }}
        class={fileClass}
      />
      <Show when={props.hint}>
        <p class="mt-2 text-xs text-muted">{props.hint}</p>
      </Show>
    </div>
  );
}
