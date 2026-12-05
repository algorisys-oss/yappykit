/**
 * Cropping a video to a region the visitor drags on a frame.
 *
 * The region is dragged on a preview of whatever size the screen allowed, so it
 * is kept as fractions of the picture (../redact/regions, which already
 * normalises a drag in any direction) and only turned into pixels here, against
 * the frame ffmpeg will crop. That frame is the picture after its rotation is
 * applied, because ffmpeg turns a phone clip upright before any filter runs.
 *
 * Every number is rounded down to even, like ./reframe's crop windows: the
 * output is yuv420p, where H.264 refuses odd sizes and an odd offset shifts the
 * colour planes by half a pixel. The source's pixel shape is kept, so a crop of
 * an anamorphic clip still plays in proportion.
 *
 * Pure, so it is tested without the engine. ./ffmpeg runs it.
 */
import type { PixelRect, Rect } from '../redact/regions';
import type { Frame } from './blur';
import { encodeArgs } from './encode';

const floorEven = (n: number) => Math.max(0, Math.floor(n / 2) * 2);

export function cropPixels(frame: Frame, r: Rect): PixelRect {
  const maxW = floorEven(frame.width);
  const maxH = floorEven(frame.height);
  const w = Math.min(maxW, Math.max(2, floorEven(r.w * frame.width)));
  const h = Math.min(maxH, Math.max(2, floorEven(r.h * frame.height)));
  const x = Math.min(floorEven(r.x * frame.width), floorEven(frame.width - w));
  const y = Math.min(floorEven(r.y * frame.height), floorEven(frame.height - h));
  return { x, y, w, h };
}

export function buildCropArgs(o: { input: string; output: string; rect: PixelRect; hasAudio: boolean }): string[] {
  const { x, y, w, h } = o.rect;
  return [
    '-i', o.input,
    '-vf', `crop=${w}:${h}:${x}:${y}`,
    '-map', '0:v:0',
    ...(o.hasAudio ? ['-map', '0:a:0'] : []),
    ...encodeArgs(o.hasAudio),
    o.output,
  ];
}
