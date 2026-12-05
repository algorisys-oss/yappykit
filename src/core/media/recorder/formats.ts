/**
 * Which file a browser can record into, and what to call it.
 *
 * MediaRecorder's formats differ by engine: Chromium and Firefox write WebM
 * with Opus, Safari writes MP4 with AAC, and recent Chromium writes MP4 too.
 * The only reliable answer is to ask (MediaRecorder.isTypeSupported), so the
 * question is passed in and the candidate lists stay testable.
 */

export type RecordingKind = 'audio' | 'video';

export interface RecordingFormat {
  container: 'webm' | 'mp4' | 'ogg';
  mimeType: string;
  ext: string;
  label: string;
}

/** Most specific first: naming the codec stops a browser picking an odd default. */
const CANDIDATES: Record<RecordingKind, string[]> = {
  audio: [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4;codecs=mp4a.40.2',
    'audio/mp4',
    'audio/ogg;codecs=opus',
    'audio/ogg',
  ],
  video: [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
    'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
    'video/mp4;codecs=avc1,mp4a.40.2',
    'video/mp4',
  ],
};

const LABEL = { webm: 'WebM', mp4: 'MP4', ogg: 'Ogg' } as const;

function containerOf(mime: string): RecordingFormat['container'] | null {
  const base = mime.split(';')[0]!.trim().toLowerCase();
  if (base.endsWith('/webm')) return 'webm';
  if (base.endsWith('/mp4')) return 'mp4';
  if (base.endsWith('/ogg')) return 'ogg';
  return null;
}

/** One format per container this browser can record, in order of preference. */
export function recordingFormats(kind: RecordingKind, isSupported: (mime: string) => boolean): RecordingFormat[] {
  const out: RecordingFormat[] = [];
  for (const mimeType of CANDIDATES[kind]) {
    const container = containerOf(mimeType)!;
    if (out.some((f) => f.container === container)) continue;
    let ok = false;
    try {
      ok = isSupported(mimeType);
    } catch {
      ok = false;
    }
    if (ok) out.push({ container, mimeType, ext: extForMime(mimeType, kind), label: LABEL[container] });
  }
  return out;
}

/**
 * The file extension for what the recorder actually produced.
 *
 * Read from the blob's type, not from what was asked: a browser may record
 * Matroska when asked for WebM with H.264, and the file should say so.
 */
export function extForMime(mime: string, kind: RecordingKind): string {
  const base = mime.split(';')[0]!.trim().toLowerCase();
  if (base.endsWith('/mp4')) return kind === 'audio' ? 'm4a' : 'mp4';
  if (base.endsWith('/ogg')) return 'ogg';
  if (base.endsWith('/x-matroska')) return 'mkv';
  return 'webm';
}

const two = (n: number) => String(n).padStart(2, '0');

/** recording-2026-12-05-143007.webm, in local time, so files sort by when they were made. */
export function recordingName(prefix: string, at: Date, ext: string): string {
  const date = `${at.getFullYear()}-${two(at.getMonth() + 1)}-${two(at.getDate())}`;
  return `${prefix}-${date}-${two(at.getHours())}${two(at.getMinutes())}${two(at.getSeconds())}.${ext}`;
}
