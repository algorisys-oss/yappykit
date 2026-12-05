/**
 * Turning a video a quarter, a half or three quarters, and mirroring it.
 *
 * There are two honest ways to turn a video and they are not the same thing.
 * MP4 and MOV carry a display matrix, a flag that tells the player which way
 * up to show the picture; phones use it for every upright clip. Changing the
 * flag copies the video bit for bit, so it is lossless and takes seconds, but
 * the picture inside is still stored on its side, and the odd editor or old
 * player that ignores the flag shows it that way. Re-encoding turns the pixels
 * themselves, so it plays right everywhere, at the cost of an encode.
 *
 * This site's ffmpeg.wasm build is ffmpeg 5.1, which has no -display_rotation
 * option. It does still honour the older `rotate` stream tag when copying, and
 * on this build `rotate=90` was measured (2026-12-05) to play a quarter turn
 * COUNTERCLOCKWISE, so `rotationTag` works in that direction. A mirror cannot
 * be written that way at all, so a flip always re-encodes. WebM and MKV have no
 * flag a browser reads, so they always re-encode too.
 *
 * Pure, so it is tested without the engine. ./ffmpeg runs it.
 */
import { EVEN_DIMENSIONS, encodeArgs } from './encode';

export type Turn = 0 | 90 | 180 | 270;

export interface RotateChoice {
  /** Clockwise, as the visitor sees it. */
  turn: Turn;
  /** Mirror left to right, after turning. */
  flipH: boolean;
  /** Mirror top to bottom, after turning. */
  flipV: boolean;
}

const mod360 = (n: number) => ((n % 360) + 360) % 360;

/**
 * The `rotate` tag that makes a clip already playing `sourceRotation`° clockwise
 * play `turn`° further round.
 */
export function rotationTag(sourceRotation: number, turn: Turn): number {
  return mod360(-(sourceRotation + turn));
}

/** Both flips are a half turn; folding them in shows what the choice really is. */
function normalise(c: RotateChoice): RotateChoice {
  return c.flipH && c.flipV ? { turn: mod360(c.turn + 180) as Turn, flipH: false, flipV: false } : c;
}

export function isNoChange(choice: RotateChoice): boolean {
  const c = normalise(choice);
  return c.turn === 0 && !c.flipH && !c.flipV;
}

export function canRotateLosslessly(fileName: string, choice: RotateChoice): boolean {
  const c = normalise(choice);
  return /\.(mp4|m4v|mov)$/i.test(fileName) && !c.flipH && !c.flipV && c.turn !== 0;
}

export function rotateFilters(choice: RotateChoice): string[] {
  const out: string[] = [];
  if (choice.turn === 90) out.push('transpose=clock');
  else if (choice.turn === 270) out.push('transpose=cclock');
  else if (choice.turn === 180) out.push('hflip', 'vflip');
  if (choice.flipH) out.push('hflip');
  if (choice.flipV) out.push('vflip');
  return out;
}

export function rotatedSize(size: { width: number; height: number }, turn: Turn): { width: number; height: number } {
  return turn === 90 || turn === 270 ? { width: size.height, height: size.width } : size;
}

/** The CSS transform that previews the choice on the playing video. */
export function previewTransform(choice: RotateChoice): string {
  const parts: string[] = [];
  if (choice.flipH || choice.flipV) parts.push(`scale(${choice.flipH ? -1 : 1}, ${choice.flipV ? -1 : 1})`);
  if (choice.turn !== 0) parts.push(`rotate(${choice.turn}deg)`);
  return parts.length ? parts.join(' ') : 'none';
}

export interface RotateArgsOptions {
  way: 'lossless' | 'encode';
  choice: RotateChoice;
  /** Clockwise degrees the source already plays with (./probe). */
  sourceRotation: number;
  hasAudio: boolean;
  input: string;
  output: string;
}

export function buildRotateArgs(o: RotateArgsOptions): string[] {
  if (o.way === 'lossless') {
    const c = normalise(o.choice);
    return [
      '-i', o.input,
      '-map', '0:v:0',
      '-map', '0:a?',
      '-c', 'copy',
      '-metadata:s:v:0', `rotate=${rotationTag(o.sourceRotation, c.turn)}`,
      '-movflags', '+faststart',
      o.output,
    ];
  }
  // ffmpeg applies the source's own rotation before these filters, so they
  // turn the picture the visitor saw, not the one stored on its side.
  return [
    '-i', o.input,
    '-vf', [...rotateFilters(o.choice), EVEN_DIMENSIONS].join(','),
    '-map', '0:v:0',
    ...(o.hasAudio ? ['-map', '0:a:0'] : []),
    ...encodeArgs(o.hasAudio),
    o.output,
  ];
}
