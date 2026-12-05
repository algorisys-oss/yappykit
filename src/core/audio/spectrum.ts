/**
 * Spectrogram: how loud each frequency is, column by column across a file.
 *
 * Each column is a Hann-windowed FFT. A long file has far more samples per
 * column than one window holds, so up to MAX_AVERAGED windows spread across
 * the column are averaged; a column is then a fair summary of its slice and
 * not one lucky 50 ms of it, and the cost still stays bounded for an hour of
 * audio. Channels are averaged as power, not mixed as samples, so a stereo
 * file with one channel inverted does not cancel itself out.
 *
 * Runs in spectrogram.worker.ts. Levels are dB relative to a full-scale sine.
 */

export const FLOOR_DB = -120;
const MAX_AVERAGED = 8;

export interface Spectrogram {
  columns: number;
  /** fftSize / 2: bin k is k * binHz. */
  bins: number;
  binHz: number;
  /** dB, column-major: data[column * bins + bin]. */
  data: Float32Array;
  /** The peak of the whole file's average spectrum, between bins; 0 for silence. */
  strongestHz: number;
}

/** In-place iterative radix-2 FFT. */
export function fft(re: Float64Array, im: Float64Array): void {
  const n = re.length;
  if (n & (n - 1) || n !== im.length) throw new Error('FFT length must be a power of two.');
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j]!, re[i]!];
      [im[i], im[j]] = [im[j]!, im[i]!];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len;
    const wr = Math.cos(ang);
    const wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1;
      let ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const a = i + k;
        const b = a + len / 2;
        const tr = re[b]! * cr - im[b]! * ci;
        const ti = re[b]! * ci + im[b]! * cr;
        re[b] = re[a]! - tr;
        im[b] = im[a]! - ti;
        re[a] = re[a]! + tr;
        im[a] = im[a]! + ti;
        const nr = cr * wr - ci * wi;
        ci = cr * wi + ci * wr;
        cr = nr;
      }
    }
  }
}

export function spectrogram(
  channels: readonly Float32Array[],
  sampleRate: number,
  opts: { fftSize: number; columns: number },
): Spectrogram {
  const { fftSize: n, columns } = opts;
  const bins = n / 2;
  const length = channels[0]?.length ?? 0;
  const win = Float64Array.from({ length: n }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n));
  // Amplitude of a sine through a Hann window is A * sum(w) / 2.
  const scale = 2 / win.reduce((a, b) => a + b, 0);
  const re = new Float64Array(n);
  const im = new Float64Array(n);
  const power = new Float64Array(bins);
  const total = new Float64Array(bins);
  const data = new Float32Array(columns * bins);
  const seg = length / columns;
  const count = Math.min(MAX_AVERAGED, Math.max(1, Math.floor(seg / n)));

  for (let c = 0; c < columns; c++) {
    power.fill(0);
    for (let j = 0; j < count; j++) {
      const centre = c * seg + ((j + 0.5) * seg) / count;
      const start = Math.max(0, Math.min(length - n, Math.round(centre - n / 2)));
      for (const x of channels) {
        for (let i = 0; i < n; i++) {
          const s = start + i;
          re[i] = s < length ? x[s]! * win[i]! : 0;
          im[i] = 0;
        }
        fft(re, im);
        for (let k = 0; k < bins; k++) power[k] = power[k]! + re[k]! * re[k]! + im[k]! * im[k]!;
      }
    }
    const div = count * channels.length;
    for (let k = 0; k < bins; k++) {
      const p = (power[k]! / div) * scale * scale;
      total[k] = total[k]! + p;
      data[c * bins + k] = p > 0 ? Math.max(FLOOR_DB, 10 * Math.log10(p)) : FLOOR_DB;
    }
  }

  let best = 0;
  for (let k = 1; k < bins; k++) if (total[k]! > total[best]!) best = k;
  let strongestHz = 0;
  if (best > 0 && total[best]! > 0) {
    // A parabola through the peak bin and its neighbours, in dB, lands within
    // a fraction of a bin of the true frequency for a Hann window.
    const db = (k: number) => 10 * Math.log10(Math.max(total[k] ?? 0, 1e-30));
    const a = db(best - 1);
    const b = db(best);
    const g = best + 1 < bins ? db(best + 1) : a;
    const d = a - 2 * b + g;
    strongestHz = (best + (d === 0 ? 0 : (0.5 * (a - g)) / d)) * (sampleRate / n);
  }

  return { columns, bins, binHz: sampleRate / n, data, strongestHz };
}

/** The (fractional) bin a pixel row shows, row 0 at the top. Log starts at bin 1, since bin 0 is DC. */
export function rowToBin(row: number, rows: number, scale: 'linear' | 'log', bins: number): number {
  const up = 1 - (row + 0.5) / rows;
  return scale === 'linear' ? up * bins : bins ** up;
}
