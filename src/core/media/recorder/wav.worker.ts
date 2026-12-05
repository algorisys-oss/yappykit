/// <reference lib="webworker" />
/**
 * Writes a WAV off the main thread: an hour of stereo is several hundred
 * million bytes to fill, which would freeze the page.
 */
import { encodeWav } from './wav';

self.onmessage = (e: MessageEvent<{ channels: Float32Array[]; sampleRate: number }>) => {
  try {
    const buf = encodeWav(e.data.channels, e.data.sampleRate);
    (self as unknown as Worker).postMessage({ ok: true, buf }, [buf]);
  } catch (err) {
    (self as unknown as Worker).postMessage({ ok: false, error: String(err) });
  }
};
