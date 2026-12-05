/**
 * Making a video smaller in pixels: 1080p, 720p, 480p, half size, or a width.
 *
 * "720p" names the short side, which is what people mean by it whichever way
 * up the clip is: a 1920 by 1080 clip becomes 1280 by 720, and the same clip
 * filmed upright becomes 720 by 1280. Sizes are worked out from the picture as
 * it plays (rotation and non-square pixels applied, as ffmpeg applies them
 * before the scale filter), kept in proportion, and rounded to even numbers,
 * because H.264 in yuv420p refuses odd ones.
 *
 * It never enlarges. Scaling up adds pixels and no detail, so a target at or
 * above the source comes back null and the page says why.
 *
 * Pure, so it is tested without the engine. ./ffmpeg runs it.
 */
import { encodeArgs } from './encode';
import type { VideoStream } from './probe';

export interface Size {
  width: number;
  height: number;
}

export type ResizeTarget = { kind: 'p'; lines: number } | { kind: 'half' } | { kind: 'width'; width: number };

const even = (n: number) => Math.max(2, 2 * Math.round(n / 2));

/** The size the picture plays at. */
export function pictureSize(v: Pick<VideoStream, 'width' | 'height' | 'sar' | 'rotation'>): Size {
  const [n, d] = v.sar && v.sar[0] > 0 && v.sar[1] > 0 ? v.sar : [1, 1];
  const width = Math.round((v.width * n) / d);
  return v.rotation === 90 || v.rotation === 270 ? { width: v.height, height: width } : { width, height: v.height };
}

/** The output size, or null when the target would not make the picture smaller. */
export function resizeTo(src: Size, target: ResizeTarget): Size | null {
  let out: Size;
  if (target.kind === 'half') {
    out = { width: even(src.width / 2), height: even(src.height / 2) };
  } else if (target.kind === 'width') {
    if (!(target.width > 0)) return null;
    out = { width: even(target.width), height: even((target.width * src.height) / src.width) };
  } else {
    const k = target.lines / Math.min(src.width, src.height);
    out = { width: even(src.width * k), height: even(src.height * k) };
  }
  return out.width < src.width && out.height <= src.height ? out : null;
}

export function buildResizeArgs(o: { input: string; output: string; size: Size; hasAudio: boolean }): string[] {
  return [
    '-i', o.input,
    // setsar=1: the size is already worked out in square pixels.
    '-vf', `scale=${o.size.width}:${o.size.height}:flags=lanczos,setsar=1`,
    '-map', '0:v:0',
    ...(o.hasAudio ? ['-map', '0:a:0'] : []),
    ...encodeArgs(o.hasAudio),
    o.output,
  ];
}
