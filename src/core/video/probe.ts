/**
 * What is in a video file, read from ffmpeg's own input summary.
 *
 * The engine prints a stream table whenever it opens a file (./ffmpeg
 * `probeFile`), and that table already says everything the inspector shows and
 * every other video tool needs before it builds a job: the size, the frame
 * rate, the codecs that decide whether a stream can be copied, and the display
 * matrix that decides which way up the picture plays. Parsing the text costs
 * nothing next to running a second tool such as ffprobe, which the wasm build
 * does not ship.
 *
 * The lines it is tested on are the ones this site's ffmpeg 5.1 build prints.
 *
 * Pure, so it is tested without the engine.
 */

export interface VideoStream {
  codec: string;
  /** "High", "Main", "Profile 0"; null when ffmpeg names none. */
  profile: string | null;
  pixFmt: string | null;
  /** Stored size, before any rotation is applied. */
  width: number;
  height: number;
  sar: [number, number] | null;
  fps: number | null;
  bitrateKbps: number | null;
  /** Clockwise degrees the player turns the picture: 0, 90, 180 or 270. */
  rotation: number;
}

export interface AudioStream {
  codec: string;
  profile: string | null;
  sampleRate: number | null;
  /** As ffmpeg names the layout: "mono", "stereo", "5.1(side)". */
  channels: string | null;
  channelCount: number | null;
  bitrateKbps: number | null;
}

export interface MediaInfo {
  /** ffmpeg's demuxer family, e.g. "matroska,webm". See `containerLabel`. */
  format: string | null;
  durationSec: number | null;
  bitrateKbps: number | null;
  /** The first video stream; the one every tool here works on. */
  video: VideoStream | null;
  audio: AudioStream[];
}

const INPUT = /^Input #0, (.+), from '/;
const DURATION = /Duration: (\d+):(\d+):(\d+(?:\.\d+)?)/;
const TOTAL_RATE = /Duration: .*bitrate: (\d+) kb\/s/;
const STREAM = /Stream #\d+:\d+.*?: (Video|Audio|Subtitle|Data): (.*)$/;
const ROTATION = /displaymatrix: rotation of (-?\d+(?:\.\d+)?) degrees/;
/** A size such as 1920x1080, but not a codec tag such as 0x31637661. */
const SIZE = /(?:^|[\s,])(\d{1,5})x(\d{1,5})(?=[\s,[]|$)/;
const KBPS = /(\d+) kb\/s/;

/** Split on commas that are not inside (…) or […], as ffmpeg nests them. */
function topLevelParts(s: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let cur = '';
  for (const ch of s) {
    if (ch === '(' || ch === '[') depth++;
    else if (ch === ')' || ch === ']') depth = Math.max(0, depth - 1);
    if (ch === ',' && depth === 0) {
      parts.push(cur.trim());
      cur = '';
    } else cur += ch;
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
}

/** "h264 (High) (avc1 / 0x31637661)" → codec and profile, skipping the tag. */
function codecOf(part: string): { codec: string; profile: string | null } {
  const codec = /^([a-z0-9_]+)/i.exec(part)?.[1] ?? part;
  const profile = [...part.matchAll(/\(([^)]+)\)/g)].map((m) => m[1]!).find((p) => !p.includes(' / 0x')) ?? null;
  return { codec, profile };
}

/** "29.97 fps", "15 fps", "1k fps". */
function rate(s: string, unit: string): number | null {
  const m = new RegExp(`(\\d+(?:\\.\\d+)?)(k?) ${unit}(?:\\b|,|$)`).exec(s);
  if (!m) return null;
  return Number(m[1]) * (m[2] ? 1000 : 1);
}

const CHANNEL_COUNTS: Record<string, number> = {
  mono: 1,
  stereo: 2,
  '2.1': 3,
  '3.0': 3,
  quad: 4,
  '4.0': 4,
  '5.0': 5,
  '5.1': 6,
  '6.1': 7,
  '7.1': 8,
};

function channelCount(layout: string): number | null {
  const base = layout.replace(/\(.*\)$/, '');
  if (base in CHANNEL_COUNTS) return CHANNEL_COUNTS[base]!;
  const n = /^(\d+) channels$/.exec(layout);
  return n ? Number(n[1]) : null;
}

function parseVideo(desc: string): VideoStream | null {
  const parts = topLevelParts(desc);
  const size = SIZE.exec(desc);
  if (!size) return null;
  const sar = /SAR (\d+):(\d+)/.exec(desc);
  const pixPart = parts[1] && !SIZE.test(parts[1]) ? parts[1] : null;
  const rest = parts.slice(1).join(', ');
  const bitratePart = parts.find((p) => KBPS.test(p));
  return {
    ...codecOf(parts[0] ?? ''),
    pixFmt: pixPart ? /^([a-z0-9_]+)/i.exec(pixPart)?.[1] ?? null : null,
    width: Number(size[1]),
    height: Number(size[2]),
    sar: sar ? [Number(sar[1]), Number(sar[2])] : null,
    fps: rate(rest, 'fps') ?? rate(rest, 'tbr'),
    bitrateKbps: bitratePart ? Number(KBPS.exec(bitratePart)![1]) : null,
    rotation: 0,
  };
}

function parseAudio(desc: string): AudioStream {
  const parts = topLevelParts(desc);
  const hz = parts.find((p) => / Hz$/.test(p));
  const hzAt = hz ? parts.indexOf(hz) : -1;
  const channels = hzAt >= 0 ? (parts[hzAt + 1] ?? null) : null;
  const bitratePart = parts.find((p) => KBPS.test(p));
  return {
    ...codecOf(parts[0] ?? ''),
    sampleRate: hz ? Number(hz.replace(/ Hz$/, '')) : null,
    channels,
    channelCount: channels ? channelCount(channels) : null,
    bitrateKbps: bitratePart ? Number(KBPS.exec(bitratePart)![1]) : null,
  };
}

/** Read the stream table `probeFile` returns. Anything unreadable comes back null. */
export function parseProbe(lines: readonly string[]): MediaInfo {
  const info: MediaInfo = { format: null, durationSec: null, bitrateKbps: null, video: null, audio: [] };
  // Side data belongs to the stream line above it.
  let last: 'video' | 'other' | null = null;
  for (const line of lines) {
    const input = INPUT.exec(line);
    if (input && info.format === null) info.format = input[1]!;

    const d = DURATION.exec(line);
    if (d && info.durationSec === null) info.durationSec = Number(d[1]) * 3600 + Number(d[2]) * 60 + Number(d[3]);
    const total = TOTAL_RATE.exec(line);
    if (total && info.bitrateKbps === null) info.bitrateKbps = Number(total[1]);

    const s = STREAM.exec(line);
    if (s) {
      last = 'other';
      if (s[1] === 'Video' && info.video === null) {
        info.video = parseVideo(s[2]!);
        if (info.video) last = 'video';
      } else if (s[1] === 'Audio') info.audio.push(parseAudio(s[2]!));
      continue;
    }

    const r = ROTATION.exec(line);
    if (r && last === 'video' && info.video) {
      // ffmpeg prints the matrix angle counterclockwise; players turn the other way.
      const ccw = Math.round(Number(r[1]) / 90) * 90;
      info.video.rotation = (((-ccw) % 360) + 360) % 360;
    }
  }
  return info;
}

/** The picture's size as it plays, after the player applies the rotation. */
export function displaySize(v: Pick<VideoStream, 'width' | 'height' | 'rotation'>): { width: number; height: number } {
  return v.rotation === 90 || v.rotation === 270 ? { width: v.height, height: v.width } : { width: v.width, height: v.height };
}

/**
 * ffmpeg reports a demuxer family ("mov,mp4,m4a,3gp,3g2,mj2"), not the format
 * the file is; the extension settles which member of the family it is.
 */
export function containerLabel(format: string | null, fileName: string): string {
  const ext = /\.([a-z0-9]+)$/i.exec(fileName)?.[1]?.toLowerCase() ?? '';
  if (!format) return 'Unknown';
  if (format.startsWith('matroska')) return ext === 'webm' ? 'WebM' : 'Matroska (MKV)';
  if (format.startsWith('mov,')) {
    if (ext === 'mov' || ext === 'qt') return 'QuickTime (MOV)';
    if (ext === 'm4v') return 'MP4 (M4V)';
    if (ext === '3gp' || ext === '3g2') return '3GP';
    return 'MP4';
  }
  return format.split(',')[0]!.toUpperCase();
}

const CODEC_NAMES: Record<string, string> = {
  h264: 'H.264 / AVC',
  hevc: 'H.265 / HEVC',
  av1: 'AV1',
  vp8: 'VP8',
  vp9: 'VP9',
  mpeg4: 'MPEG-4 Part 2',
  mpeg2video: 'MPEG-2',
  prores: 'Apple ProRes',
  mjpeg: 'Motion JPEG',
  gif: 'GIF',
  aac: 'AAC',
  mp3: 'MP3',
  opus: 'Opus',
  vorbis: 'Vorbis',
  flac: 'FLAC',
  ac3: 'Dolby Digital (AC-3)',
  eac3: 'Dolby Digital Plus (E-AC-3)',
  alac: 'Apple Lossless',
  pcm_s16le: 'PCM (uncompressed)',
  pcm_s24le: 'PCM (uncompressed)',
};

export const codecName = (codec: string): string => CODEC_NAMES[codec] ?? codec.toUpperCase();

const withProfile = (codec: string, profile: string | null) => (profile ? `${codecName(codec)} (${profile})` : codecName(codec));

/** "2.01 s", "1:15.5", "1:02:03.5". */
export function formatDuration(sec: number): string {
  if (sec < 60) return `${Number(sec.toFixed(2))} s`;
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Number((sec % 60).toFixed(1));
  const ss = (s < 10 ? '0' : '') + String(s);
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}

const kbps = (n: number) => `${n.toLocaleString('en')} kb/s`;

function channelsLabel(a: AudioStream): string {
  const base = a.channels?.replace(/\(.*\)$/, '') ?? null;
  if (base === 'mono') return 'Mono';
  if (base === 'stereo') return 'Stereo';
  if (base && /^\d\.\d$/.test(base)) return `${base} surround (${a.channelCount} channels)`;
  return a.channels ?? 'Unknown';
}

export interface InfoRow {
  label: string;
  value: string;
}

/** The inspector's table, in the order a person reads it. */
export function describeMedia(info: MediaInfo, fileName: string): InfoRow[] {
  const rows: InfoRow[] = [{ label: 'Container', value: containerLabel(info.format, fileName) }];
  if (info.durationSec !== null) rows.push({ label: 'Duration', value: formatDuration(info.durationSec) });
  const v = info.video;
  if (v) {
    rows.push({ label: 'Resolution', value: `${v.width} × ${v.height}` });
    if (v.fps !== null) rows.push({ label: 'Frame rate', value: `${Number(v.fps.toFixed(3))} fps` });
    rows.push({ label: 'Video codec', value: withProfile(v.codec, v.profile) });
    if (v.pixFmt) rows.push({ label: 'Pixel format', value: v.pixFmt });
    if (v.bitrateKbps !== null) rows.push({ label: 'Video bitrate', value: kbps(v.bitrateKbps) });
    const shown = displaySize(v);
    rows.push({
      label: 'Rotation',
      value: v.rotation === 0 ? 'None' : `${v.rotation}° clockwise, so it plays as ${shown.width} × ${shown.height}`,
    });
  } else {
    rows.push({ label: 'Video', value: 'No video track' });
  }
  const a = info.audio[0];
  if (a) {
    rows.push({ label: 'Audio codec', value: withProfile(a.codec, a.profile) });
    rows.push({ label: 'Audio channels', value: channelsLabel(a) });
    if (a.sampleRate !== null) rows.push({ label: 'Sample rate', value: `${Number((a.sampleRate / 1000).toFixed(3))} kHz` });
    if (a.bitrateKbps !== null) rows.push({ label: 'Audio bitrate', value: kbps(a.bitrateKbps) });
    if (info.audio.length > 1) rows.push({ label: 'Audio tracks', value: String(info.audio.length) });
  } else {
    rows.push({ label: 'Audio codec', value: 'No audio track' });
  }
  if (info.bitrateKbps !== null) rows.push({ label: 'Overall bitrate', value: kbps(info.bitrateKbps) });
  return rows;
}
