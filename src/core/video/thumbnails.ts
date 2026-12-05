/**
 * A contact sheet: frames spread across a video, as one picture and as files.
 *
 * Each frame is taken from the middle of its share of the running time, so the
 * first cell is not the black frame most clips open on and the last is not the
 * fade out. Each one is read through its own `-ss` input: ffmpeg seeks to the
 * keyframe before it and decodes only from there, so a 25 frame sheet of an
 * hour-long film decodes seconds of video rather than the hour. Measured under
 * Node on this site's build: 25 frames of a 117 MB 1080p clip in 5 s.
 *
 * Everything is PNG. This ffmpeg.wasm build (5.1) crashes ("memory access out
 * of bounds") when one run writes JPEG to two outputs, which is exactly the
 * sheet plus the frames, and PNG also keeps the frames exactly as decoded.
 *
 * Pure, so it is tested without the engine. ./ffmpeg runs it.
 */
import { t } from './encode';

export const GRIDS = [
  { cols: 3, rows: 3 },
  { cols: 4, rows: 4 },
  { cols: 5, rows: 5 },
] as const;

/** About as wide as a laptop screen shows a picture without scrolling. */
const SHEET_WIDTH = 1600;

const even = (n: number) => Math.max(2, 2 * Math.round(n / 2));
const floorEven = (n: number) => Math.max(2, Math.floor(n / 2) * 2);

export function sheetTimes(duration: number, count: number): number[] {
  return Array.from({ length: count }, (_, i) => Number((((i + 0.5) * duration) / count).toFixed(3)));
}

/** One cell of the sheet, in proportion, never larger than the video itself. */
export function cellSize(picture: { width: number; height: number }, cols: number): { width: number; height: number } {
  const width = Math.min(floorEven(picture.width), floorEven(SHEET_WIDTH / cols));
  return { width, height: even((width * picture.height) / picture.width) };
}

export interface ThumbnailArgsOptions {
  input: string;
  times: readonly number[];
  cols: number;
  rows: number;
  cell: { width: number; height: number };
}

export function buildThumbnailArgs(o: ThumbnailArgsOptions): string[] {
  const inputs = o.times.flatMap((s) => ['-ss', t(s), '-i', o.input]);
  const one = o.times.map((_, i) => `[${i}:v]trim=end_frame=1,setpts=PTS-STARTPTS[f${i}];`).join('');
  const labels = o.times.map((_, i) => `[f${i}]`).join('');
  // Every frame arrives with timestamp 0; setpts=N/TB numbers them, without
  // which the encoders refuse the second frame as out of order.
  const graph =
    `${one}${labels}concat=n=${o.times.length}:v=1:a=0,setpts=N/TB,split=2[s][e];` +
    `[s]scale=${o.cell.width}:${o.cell.height},setsar=1,tile=${o.cols}x${o.rows}:padding=6:margin=6:color=white[g]`;
  return [
    ...inputs,
    '-filter_complex', graph,
    '-map', '[g]', '-frames:v', '1', 'out-sheet.png',
    '-map', '[e]', '-fps_mode', 'passthrough', 'out-frame-%03d.png',
  ];
}
