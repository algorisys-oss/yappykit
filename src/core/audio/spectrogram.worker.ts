import { serve } from '../workers/once';
import { spectrogram, type Spectrogram } from './spectrum';

export interface SpectrogramRequest {
  channels: Float32Array[];
  sampleRate: number;
  fftSize: number;
  columns: number;
}

/** Thousands of FFTs for a long file; the result travels back by transfer. */
serve<SpectrogramRequest, Spectrogram>(
  (r) => spectrogram(r.channels, r.sampleRate, { fftSize: r.fftSize, columns: r.columns }),
  (s) => [s.data.buffer as ArrayBuffer],
);
