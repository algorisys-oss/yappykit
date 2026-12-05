import { onCleanup, onMount } from 'solid-js';

/**
 * Theme colours for the audio tools' canvases.
 *
 * A canvas does not follow CSS, so its colours are read from the
 * --zen-color-* properties at draw time, and the picture is redrawn when
 * `data-theme` flips. Tokens may be written in any CSS colour syntax (hex,
 * rgb, oklch), so each is resolved to RGB by painting it on a 1×1 canvas
 * rather than by parsing it here.
 */

export type Rgb = [number, number, number];

export interface Theme {
  bg: Rgb;
  fg: Rgb;
  muted: Rgb;
  border: Rgb;
  primary: Rgb;
}

export function readTheme(): Theme {
  const css = getComputedStyle(document.documentElement);
  const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
  const rgb = (name: string, fallback: string): Rgb => {
    probe.clearRect(0, 0, 1, 1);
    probe.fillStyle = fallback;
    probe.fillStyle = css.getPropertyValue(name).trim() || fallback;
    probe.fillRect(0, 0, 1, 1);
    const d = probe.getImageData(0, 0, 1, 1).data;
    return [d[0]!, d[1]!, d[2]!];
  };
  return {
    bg: rgb('--zen-color-background', '#fff'),
    fg: rgb('--zen-color-foreground', '#000'),
    muted: rgb('--zen-color-muted-fg', '#666'),
    border: rgb('--zen-color-border', '#ccc'),
    primary: rgb('--zen-color-primary', '#36c'),
  };
}

export const css = ([r, g, b]: Rgb, alpha = 1): string => `rgba(${r},${g},${b},${alpha})`;

/** Call `redraw` when the theme changes or the element is resized. */
export function useRedraw(el: () => HTMLElement | undefined, redraw: () => void): void {
  onMount(() => {
    const mo = new MutationObserver(redraw);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
    const ro = new ResizeObserver(redraw);
    const target = el();
    if (target) ro.observe(target);
    onCleanup(() => {
      mo.disconnect();
      ro.disconnect();
    });
  });
}

/** Size a canvas to its box at the screen's pixel density; returns the CSS size. */
export function fitCanvas(c: HTMLCanvasElement, cssHeight: number): { w: number; h: number; dpr: number } {
  const dpr = Math.min(3, window.devicePixelRatio || 1);
  const w = Math.max(1, c.clientWidth);
  c.style.height = `${cssHeight}px`;
  c.width = Math.round(w * dpr);
  c.height = Math.round(cssHeight * dpr);
  return { w, h: cssHeight, dpr };
}

/** Save a canvas as a PNG file. */
export function savePng(c: HTMLCanvasElement, name: string, save: (b: Blob, n: string) => void): Promise<void> {
  return new Promise((resolve, reject) =>
    c.toBlob((b) => {
      if (b) {
        save(b, name);
        resolve();
      } else reject(new Error('This picture could not be saved.'));
    }, 'image/png'),
  );
}
