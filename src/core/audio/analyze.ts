/**
 * What is in a decoded audio file: levels, clipping, DC offset and silence.
 *
 * One pass per channel over every sample, so a long file is tens of millions
 * of iterations: the page runs this in analyze.worker.ts, never on the main
 * thread. Levels are sample peaks and plain RMS in dBFS. They are not LUFS,
 * which weights frequencies the way the ear does and gates out quiet parts;
 * the copy says so rather than calling RMS "loudness" without qualification.
 */

export interface AudioInput {
  sampleRate: number;
  channels: Float32Array[];
}

export interface ChannelStats {
  peakDb: number;
  rmsDb: number;
  /** Mean sample value, as a fraction of full scale. */
  dcOffset: number;
}

export interface Gap {
  start: number;
  end: number;
}

export interface AudioStats {
  duration: number;
  sampleRate: number;
  channelCount: number;
  peakDb: number;
  rmsDb: number;
  perChannel: ChannelStats[];
  /** Samples at or past full scale, summed over every channel. */
  clipped: number;
  leadingSilence: number;
  trailingSilence: number;
  /** Silent stretches of at least MIN_GAP_S between the first and last sound. */
  gaps: Gap[];
}

/** Quieter than this counts as silence: well under any room's noise floor. */
export const SILENCE_DB = -60;
export const MIN_GAP_S = 0.2;
/**
 * A 16-bit file's loudest positive sample is 32767/32768, not 1, so "at full
 * scale" has to allow that last step or a clipped 16-bit file reads as clean.
 */
const CLIP = 32767 / 32768;
const WINDOW_S = 0.01;

export const toDb = (x: number): number => (x <= 0 ? -Infinity : 20 * Math.log10(x));

export function formatDb(db: number): string {
  if (db === -Infinity) return 'silent';
  const r = db.toFixed(1);
  return `${r === '-0.0' ? '0.0' : r} dBFS`;
}

export function formatSeconds(s: number): string {
  if (s < 60) return `${s.toFixed(2)} s`;
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = (s % 60).toFixed(1).padStart(4, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
}

export const formatDc = (x: number): string => `${(x * 100).toFixed(2).replace(/^-0\.00$/, '0.00')}%`;

export function analyzeAudio({ sampleRate, channels }: AudioInput): AudioStats {
  const frames = channels[0]?.length ?? 0;
  const threshold = 10 ** (SILENCE_DB / 20);
  const win = Math.max(1, Math.round(WINDOW_S * sampleRate));
  const windows = Math.ceil(frames / win);
  const loudWindow = new Uint8Array(windows);
  let first = -1;
  let last = -1;
  let clipped = 0;
  let sumSq = 0;
  let peak = 0;

  const perChannel = channels.map((x) => {
    let p = 0;
    let sq = 0;
    let sum = 0;
    for (let i = 0; i < frames; i++) {
      const v = x[i]!;
      const a = v < 0 ? -v : v;
      if (a > p) p = a;
      if (a >= CLIP) clipped++;
      if (a > threshold) {
        loudWindow[(i / win) | 0] = 1;
        if (first < 0 || i < first) first = i;
        if (i > last) last = i;
      }
      sq += v * v;
      sum += v;
    }
    sumSq += sq;
    if (p > peak) peak = p;
    return { peakDb: toDb(p), rmsDb: toDb(Math.sqrt(sq / (frames || 1))), dcOffset: sum / (frames || 1) };
  });

  const duration = frames / sampleRate;
  const loudAt = (i: number) => channels.some((x) => Math.abs(x[i]!) > threshold);
  const gaps: Gap[] = [];
  if (first >= 0) {
    let w = Math.floor(first / win);
    const lastW = Math.floor(last / win);
    while (w <= lastW) {
      if (loudWindow[w]) {
        w++;
        continue;
      }
      let end = w;
      while (end <= lastW && !loudWindow[end]) end++;
      // The windows either side hold sound, so these scans stop within one window.
      let a = w * win - 1;
      while (a > 0 && !loudAt(a)) a--;
      let b = end * win;
      while (b < frames && !loudAt(b)) b++;
      const gap = { start: (a + 1) / sampleRate, end: b / sampleRate };
      if (gap.end - gap.start >= MIN_GAP_S) gaps.push(gap);
      w = end;
    }
  }

  return {
    duration,
    sampleRate,
    channelCount: channels.length,
    peakDb: toDb(peak),
    rmsDb: toDb(Math.sqrt(sumSq / ((frames * channels.length) || 1))),
    perChannel,
    clipped,
    leadingSilence: first < 0 ? duration : first / sampleRate,
    trailingSilence: first < 0 ? duration : (frames - 1 - last) / sampleRate,
    gaps,
  };
}
