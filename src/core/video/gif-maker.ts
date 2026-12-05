/**
 * Pictures to an animated GIF: in the order given, each shown for the same
 * time, looping as asked.
 *
 * The pictures can be any size and shape, so the GIF takes the first one's
 * shape and every picture is fitted inside it, centred, on white. White rather
 * than transparent on purpose: a GIF frame's see-through pixels show whatever
 * the frame before left behind, so a transparent PNG in a slideshow ghosts.
 *
 * Timing is written as timestamps in hundredths of a second, the GIF format's
 * own unit, and the encoder is told to count in the same unit. Left to its
 * defaults, ffmpeg counts in 25ths of a second, the rate it gives a still
 * picture, and half-second frames came out as 0.52, 0.48 and 0.48 s (measured
 * on this site's build).
 *
 * One palette is built from all the pictures (`stats_mode=full`), and error
 * diffusion dithering is used, because these are usually photographs, which
 * ordered dithering covers in a visible grid.
 *
 * Pure, so it is tested without the engine. ./ffmpeg runs it.
 */

export const GIF_SIZES = [
  { id: 'small', label: 'Small (320 px)', long: 320 },
  { id: 'medium', label: 'Medium (480 px)', long: 480 },
  { id: 'large', label: 'Large (640 px)', long: 640 },
  { id: 'full', label: 'Up to 1000 px', long: 1000 },
] as const;
export type GifSizeId = (typeof GIF_SIZES)[number]['id'];

/** Seconds each picture stays on screen. */
export const GIF_DELAYS = [0.1, 0.25, 0.5, 1, 2] as const;

export type GifLoop = 'forever' | 'once' | 'three';

/** More pictures than this is a video, and the tab's memory says so first. */
export const MAX_GIF_FRAMES = 150;

export function gifCanvas(first: { width: number; height: number }, long: number): { width: number; height: number } {
  const k = Math.min(1, long / Math.max(first.width, first.height));
  return { width: Math.max(1, Math.round(first.width * k)), height: Math.max(1, Math.round(first.height * k)) };
}

export function loopArg(loop: GifLoop): string {
  return loop === 'forever' ? '0' : loop === 'once' ? '-1' : '2';
}

export interface GifMakerOptions {
  inputs: readonly string[];
  canvas: { width: number; height: number };
  delaySec: number;
  loop: GifLoop;
}

export function buildGifMakerArgs(o: GifMakerOptions): string[] {
  const { width: w, height: h } = o.canvas;
  const cs = Math.max(2, Math.round(o.delaySec * 100));
  const frames = o.inputs
    .map(
      (_, i) =>
        `[${i}:v]trim=end_frame=1,scale=${w}:${h}:force_original_aspect_ratio=decrease:flags=lanczos[s${i}];` +
        `color=c=white:s=${w}x${h},trim=end_frame=1[b${i}];[b${i}][s${i}]overlay=(W-w)/2:(H-h)/2,setsar=1[f${i}];`,
    )
    .join('');
  const labels = o.inputs.map((_, i) => `[f${i}]`).join('');
  const graph =
    `${frames}${labels}concat=n=${o.inputs.length}:v=1:a=0,settb=1/100,setpts=N*${cs},split[a][b];` +
    `[a]palettegen=stats_mode=full[p];[b][p]paletteuse=dither=sierra2_4a`;
  return [
    ...o.inputs.flatMap((name) => ['-i', name]),
    '-filter_complex', graph,
    '-enc_time_base', '1/100',
    '-fps_mode', 'passthrough',
    '-loop', loopArg(o.loop),
    'out-anim.gif',
  ];
}
