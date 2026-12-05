/**
 * Waveform peaks: the lowest and highest sample under each pixel column.
 *
 * Drawing every sample of a long file on every zoom would be millions of
 * lines, so the worker reduces each channel once to buckets of a few hundred
 * samples (bucketPeaks). The page then folds whichever buckets are on screen
 * into one min/max pair per column (columnPeaks), which is cheap enough to
 * redo on every zoom step. Deep zooms read the raw samples instead, passed as
 * both min and max, so the fold is the same code either way.
 */

export interface Peaks {
  min: Float32Array;
  max: Float32Array;
}

export function bucketPeaks(x: Float32Array, size: number): Peaks {
  const n = Math.ceil(x.length / size);
  const min = new Float32Array(n);
  const max = new Float32Array(n);
  for (let b = 0; b < n; b++) {
    let lo = Infinity;
    let hi = -Infinity;
    const end = Math.min(x.length, (b + 1) * size);
    for (let i = b * size; i < end; i++) {
      const v = x[i]!;
      if (v < lo) lo = v;
      if (v > hi) hi = v;
    }
    min[b] = lo;
    max[b] = hi;
  }
  return { min, max };
}

/** Fold values [from, to) of a min/max pair into `columns` columns. */
export function columnPeaks(min: Float32Array, max: Float32Array, from: number, to: number, columns: number): Peaks {
  const out = { min: new Float32Array(columns), max: new Float32Array(columns) };
  const step = (to - from) / columns;
  for (let c = 0; c < columns; c++) {
    const a = Math.floor(from + c * step);
    const b = Math.min(min.length, Math.max(a + 1, Math.ceil(from + (c + 1) * step)));
    let lo = Infinity;
    let hi = -Infinity;
    for (let i = a; i < b; i++) {
      if (min[i]! < lo) lo = min[i]!;
      if (max[i]! > hi) hi = max[i]!;
    }
    out.min[c] = lo === Infinity ? 0 : lo;
    out.max[c] = hi === -Infinity ? 0 : hi;
  }
  return out;
}

/**
 * The slice of [0, length) shown at `zoom`, with `position` (0..1) choosing
 * where along the file it sits.
 */
export function visibleRange(length: number, zoom: number, position: number): { start: number; end: number } {
  const span = length / Math.max(1, zoom);
  const start = Math.min(length - span, Math.max(0, position * length - span / 2));
  return { start, end: start + span };
}
