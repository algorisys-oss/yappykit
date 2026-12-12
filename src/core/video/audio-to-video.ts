/**
 * Audio to Video: a song or podcast plus one picture, as an MP4 that social
 * sites accept. The page draws the frame (the picture fitted onto the chosen
 * shape) and the engine loops that still for the length of the audio.
 *
 * Two frames a second is enough for a still and keeps the encode quick in
 * the single-threaded engine; `-tune stillimage` and a short GOP keep the
 * file small and seekable.
 */
export const VIDEO_SHAPES = [
  { value: 'square', label: 'Square (Instagram feed)', width: 1080, height: 1080 },
  { value: 'landscape', label: 'Landscape (YouTube)', width: 1920, height: 1080 },
  { value: 'portrait', label: 'Portrait (Reels, Shorts, TikTok)', width: 1080, height: 1920 },
] as const;
export type VideoShape = (typeof VIDEO_SHAPES)[number]['value'];

export type Fit = 'contain' | 'cover';

/** Where to draw an image of imgW x imgH in a frame: whole and centred (contain), or filling it and cropped (cover). */
export function coverRect(imgW: number, imgH: number, outW: number, outH: number, fit: Fit) {
  const scale = fit === 'contain' ? Math.min(outW / imgW, outH / imgH) : Math.max(outW / imgW, outH / imgH);
  const width = Math.round(imgW * scale), height = Math.round(imgH * scale);
  return { x: Math.round((outW - width) / 2), y: Math.round((outH - height) / 2), width, height };
}

export function audioToVideoArgs(o: { image: string; audio: string; duration: number }): string[] {
  return [
    '-loop', '1', '-framerate', '2', '-i', o.image,
    '-i', o.audio,
    '-map', '0:v', '-map', '1:a:0',
    '-c:v', 'libx264', '-tune', 'stillimage', '-preset', 'veryfast', '-crf', '24', '-pix_fmt', 'yuv420p', '-r', '2', '-g', '4',
    '-c:a', 'aac', '-b:a', '192k',
    '-t', String(Math.round(o.duration * 10) / 10),
    '-movflags', '+faststart',
    'out-video.mp4',
  ];
}
