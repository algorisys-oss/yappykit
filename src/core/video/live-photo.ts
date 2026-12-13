/**
 * Live Photo to MP4 or GIF. On a computer a Live Photo is two files, the
 * still and a short .MOV (usually HEVC, which most browsers cannot play);
 * these are the ffmpeg arguments that turn the MOV into H.264 or a GIF, played
 * once, looped, or bounced forward and back like a Boomerang.
 */
export type Motion = 'once' | 'loop' | 'bounce';

export const MOTIONS: { value: Motion; label: string }[] = [
  { value: 'once', label: 'Play once' },
  { value: 'loop', label: 'Loop 3 times' },
  { value: 'bounce', label: 'Bounce' },
];

/** A GIF loops forever by itself, so repeating the clip inside one only adds weight. */
export const GIF_MOTIONS: { value: Motion; label: string }[] = [
  { value: 'once', label: 'Forward' },
  { value: 'bounce', label: 'Bounce' },
];

export const GIF_WIDTHS = [
  { value: 'chat', label: 'Small, for chats', width: 320 },
  { value: 'web', label: 'Medium', width: 480 },
  { value: 'large', label: 'Large', width: 720 },
] as const;

/** Even sides for yuv420p, and no wider than 1920 on the long side. */
const FIT = "scale='if(gt(iw,ih),min(1920,iw),-2)':'if(gt(iw,ih),-2,min(1920,ih))',scale=trunc(iw/2)*2:trunc(ih/2)*2";

const H264 = ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p'];

export function livePhotoMp4Args(input: string, motion: Motion): string[] {
  if (motion === 'bounce') {
    return ['-i', input, '-filter_complex', `[0:v]${FIT},split[f][b];[b]reverse[r];[f][r]concat=n=2:v=1:a=0[v]`, '-map', '[v]', '-an', ...H264, '-movflags', '+faststart', 'out-live.mp4'];
  }
  const loop = motion === 'loop' ? ['-stream_loop', '2'] : [];
  return [...loop, '-i', input, '-vf', FIT, '-map', '0:v:0', '-map', '0:a:0?', ...H264, '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', 'out-live.mp4'];
}

export function livePhotoGifArgs(input: string, motion: Motion, width: number): string[] {
  const frames = `fps=12,scale=${width}:-2:flags=lanczos`;
  const shaped = motion === 'bounce' ? `[0:v]${frames},split[f][b];[b]reverse[r];[f][r]concat=n=2:v=1:a=0` : `[0:v]${frames}`;
  const loop = motion === 'loop' ? ['-stream_loop', '2'] : [];
  return [
    ...loop, '-i', input,
    '-filter_complex', `${shaped},split[a][c];[a]palettegen=stats_mode=diff[p];[c][p]paletteuse=dither=bayer:bayer_scale=4`,
    '-an', '-loop', '0', 'out-live.gif',
  ];
}

/**
 * A Live Photo is about three seconds. Bounce holds every frame in memory to
 * reverse it, and a GIF grows with every second, so longer clips are sent to
 * the general tools instead.
 */
export const LIVE_MAX_SEC = 15;

/** Why this clip cannot be made, or undefined if it can. */
export function liveBlocked(durationSec: number | null, hasVideo: boolean): string | undefined {
  if (!hasVideo) return 'This file has no video picture.';
  if (durationSec === null || durationSec <= 0) return 'The engine could not read how long this clip is.';
  if (durationSec > LIVE_MAX_SEC) return `This clip is ${Math.round(durationSec)} s, longer than a Live Photo. Use Video to GIF or the Video Converter for longer clips.`;
  return undefined;
}

/** Seconds of output: three plays for a loop, there and back for a bounce. */
export const outputSeconds = (durationSec: number, motion: Motion) => durationSec * (motion === 'loop' ? 3 : motion === 'bounce' ? 2 : 1);
