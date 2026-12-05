import { serve } from '../workers/once';
import { bucketPeaks, type Peaks } from './peaks';

export interface PeaksRequest {
  channels: Float32Array[];
  size: number;
}

/** Reduces each channel to min/max buckets once; zooming then folds buckets, not samples. */
serve<PeaksRequest, Peaks[]>(
  (r) => r.channels.map((c) => bucketPeaks(c, r.size)),
  (out) => out.flatMap((p) => [p.min.buffer as ArrayBuffer, p.max.buffer as ArrayBuffer]),
);
