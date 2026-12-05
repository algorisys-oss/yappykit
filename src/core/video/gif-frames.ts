/**
 * Every frame of an animated GIF as its own PNG.
 *
 * A GIF frame on disk is often only the rectangle that changed, drawn over what
 * the frame before left. ffmpeg's GIF decoder composites them, so each PNG is
 * the whole picture as it showed at that moment, which is what anyone saving a
 * frame wants. The frames are passed through as decoded: ffmpeg would
 * otherwise repeat or drop them to fit a steady frame rate, and a GIF's delays
 * are rarely steady.
 *
 * The frame count and delays come from ./gif `readGifInfo`, which reads the
 * headers in milliseconds, so the page knows what it will get before the
 * engine loads.
 *
 * Pure, so it is tested without the engine. ./ffmpeg runs it.
 */

/** Past this a GIF is a video in disguise, and every frame as a PNG is gigabytes. */
export const MAX_GIF_FRAMES_OUT = 2000;

export function buildGifFramesArgs(input: string, frameCount = 0): string[] {
  const digits = Math.max(3, String(frameCount).length);
  return ['-i', input, '-fps_mode', 'passthrough', `out-frame-%0${digits}d.png`];
}

/** `cat-frame-05.png`, padded to the count so a folder lists them in order. */
export function gifFrameName(gifName: string, index: number, count: number): string {
  const dot = gifName.lastIndexOf('.');
  const stem = dot > 0 ? gifName.slice(0, dot) : gifName;
  return `${stem}-frame-${String(index + 1).padStart(String(count).length, '0')}.png`;
}

/** When each frame first shows, in seconds. */
export function frameStartTimes(delaysSec: readonly number[]): number[] {
  const out: number[] = [];
  let at = 0;
  for (const d of delaysSec) {
    out.push(Number(at.toFixed(3)));
    at += d;
  }
  return out;
}
