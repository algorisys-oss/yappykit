/**
 * Changing a video's container: MP4 out, or WebM out.
 *
 * A container is a box and the codecs are what is in it, so most conversions
 * need no encoding at all. A MOV or MKV of H.264 and AAC becomes an MP4 by
 * copying both streams into a new box, which is lossless and takes seconds.
 * Only a stream the target cannot hold is re-encoded, and the plan says which,
 * so the page can tell the visitor what really happened.
 *
 * WebM out is VP8 and Vorbis, chosen by what this site's ffmpeg.wasm build
 * (0.12.10, ffmpeg 5.1) really does, measured under Node on 2026-12-05. Its
 * VP9 encoder crashes ("memory access out of bounds") even on a 320 by 240
 * clip, and so does libopus on any stereo input; mono Opus works, which is
 * not enough. VP8 at the realtime deadline encodes about as fast as x264 at
 * veryfast (5 s of 640 by 360 at 30 fps: 1.7 s against 2.0 s), and Vorbis
 * encodes stereo and 5.1 without trouble. Every browser that plays WebM plays
 * both.
 *
 * Pure, so it is tested without the engine. ./ffmpeg runs it.
 */
import type { MediaInfo } from './probe';
import { EVEN_DIMENSIONS } from './encode';

export type ConvertTarget = 'mp4' | 'webm';
export type StreamAction = 'copy' | 'encode';

export interface ConvertPlan {
  target: ConvertTarget;
  video: StreamAction;
  audio: StreamAction | 'none';
  ext: string;
  mime: string;
}

/** Codecs each container holds as they are, and that players accept there. */
const HOLDS: Record<ConvertTarget, { video: readonly string[]; audio: readonly string[] }> = {
  mp4: { video: ['h264', 'hevc'], audio: ['aac', 'mp3'] },
  webm: { video: ['vp8', 'vp9', 'av1'], audio: ['opus', 'vorbis'] },
};

const MIME: Record<ConvertTarget, string> = { mp4: 'video/mp4', webm: 'video/webm' };

export function planConvert(info: MediaInfo, target: ConvertTarget): ConvertPlan {
  if (!info.video) throw new Error('This file has no video track to convert.');
  const holds = HOLDS[target];
  const audio = info.audio[0];
  return {
    target,
    video: holds.video.includes(info.video.codec) ? 'copy' : 'encode',
    audio: audio ? (holds.audio.includes(audio.codec) ? 'copy' : 'encode') : 'none',
    ext: target,
    mime: MIME[target],
  };
}

/**
 * VP8's bitrate cap for a clip: about 0.1 bit per pixel per frame, which looks
 * like the source at ordinary sizes. VP8 needs a cap even with -crf, or libvpx
 * falls back to its 256 kb/s default and a 1080p clip turns to mush.
 */
export function vp8Kbps(width: number, height: number, fps: number | null): number {
  const raw = Math.round((width * height * (fps ?? 30) * 0.1) / 1000);
  return Math.min(8000, Math.max(300, raw));
}

export function buildConvertArgs(plan: ConvertPlan, info: MediaInfo, input: string, output: string): string[] {
  const v = info.video!;
  const video =
    plan.video === 'copy'
      ? ['-c:v', 'copy', ...(v.codec === 'hevc' ? ['-tag:v', 'hvc1'] : [])]
      : plan.target === 'mp4'
        ? ['-vf', EVEN_DIMENSIONS, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p']
        : ['-c:v', 'libvpx', '-deadline', 'realtime', '-cpu-used', '8', '-crf', '10', '-b:v', `${vp8Kbps(v.width, v.height, v.fps)}k`, '-pix_fmt', 'yuv420p'];
  const audio =
    plan.audio === 'none'
      ? ['-an']
      : plan.audio === 'copy'
        ? ['-c:a', 'copy']
        : plan.target === 'mp4'
          ? ['-c:a', 'aac', '-b:a', '128k']
          : ['-c:a', 'libvorbis', '-q:a', '4'];
  return [
    '-i', input,
    '-map', '0:v:0',
    ...(plan.audio === 'none' ? [] : ['-map', '0:a:0']),
    ...video,
    ...audio,
    ...(plan.target === 'mp4' ? ['-movflags', '+faststart'] : []),
    output,
  ];
}

const VIDEO_CODEC: Record<ConvertTarget, string> = { mp4: 'H.264', webm: 'VP8' };
const AUDIO_CODEC: Record<ConvertTarget, string> = { mp4: 'AAC', webm: 'Vorbis' };
const NAME: Record<ConvertTarget, string> = { mp4: 'MP4', webm: 'WebM' };
const LOSSLESS = 'Nothing was re-encoded, so no quality was lost.';

/** One honest sentence about what the conversion did to each stream. */
export function explainConvert(plan: Pick<ConvertPlan, 'video' | 'audio'>, target: ConvertTarget): string {
  const vc = VIDEO_CODEC[target];
  const ac = AUDIO_CODEC[target];
  const needs = `which ${NAME[target]} needs.`;
  const silent = ' The file has no sound.';
  if (plan.audio === 'none') {
    return plan.video === 'copy' ? `Copied the picture as it is. ${LOSSLESS}${silent}` : `Re-encoded the picture to ${vc}.${silent}`;
  }
  if (plan.video === 'copy') {
    return plan.audio === 'copy'
      ? `Copied the picture and the sound as they are. ${LOSSLESS}`
      : `Copied the picture as it is and re-encoded the sound to ${ac}, ${needs}`;
  }
  return plan.audio === 'copy'
    ? `Re-encoded the picture to ${vc} and copied the sound as it is.`
    : `Re-encoded the picture to ${vc} and the sound to ${ac}, ${needs}`;
}
