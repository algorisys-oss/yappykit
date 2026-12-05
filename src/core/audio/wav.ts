/**
 * The smallest WAV writer and reader that does the job.
 *
 * The generators save what they play as 16-bit PCM WAV: every audio program
 * opens it, and 16 bits is already past what a test tone or a click needs.
 * The reader exists for the same files and for the e2e fixture, so it takes
 * 16-bit PCM and 32-bit float and refuses anything else rather than guessing.
 */

export interface DecodedWav {
  sampleRate: number;
  channels: Float32Array[];
}

/** Interleave float channels (-1..1) into a 16-bit PCM WAV file. */
export function encodeWav(channels: readonly Float32Array[], sampleRate: number): Uint8Array {
  const n = channels.length;
  const frames = channels[0]?.length ?? 0;
  if (n === 0 || channels.some((c) => c.length !== frames)) throw new Error('Every channel must have the same length.');
  const dataBytes = frames * n * 2;
  const out = new Uint8Array(44 + dataBytes);
  const v = new DataView(out.buffer);
  const text = (at: number, s: string) => {
    for (let i = 0; i < 4; i++) out[at + i] = s.charCodeAt(i);
  };
  text(0, 'RIFF');
  v.setUint32(4, 36 + dataBytes, true);
  text(8, 'WAVE');
  text(12, 'fmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, n, true);
  v.setUint32(24, sampleRate, true);
  v.setUint32(28, sampleRate * n * 2, true);
  v.setUint16(32, n * 2, true);
  v.setUint16(34, 16, true);
  text(36, 'data');
  v.setUint32(40, dataBytes, true);
  let at = 44;
  for (let i = 0; i < frames; i++) {
    for (let c = 0; c < n; c++) {
      const x = Math.max(-1, Math.min(1, channels[c]![i]!));
      // Asymmetric on purpose: 16-bit reaches -32768 but only +32767.
      v.setInt16(at, x < 0 ? Math.round(x * 32768) : Math.round(x * 32767), true);
      at += 2;
    }
  }
  return out;
}

/** Read a 16-bit PCM or 32-bit float WAV file back into float channels. */
export function decodeWav(bytes: Uint8Array): DecodedWav {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const tag = (at: number) => String.fromCharCode(bytes[at]!, bytes[at + 1]!, bytes[at + 2]!, bytes[at + 3]!);
  if (bytes.byteLength < 12 || tag(0) !== 'RIFF' || tag(8) !== 'WAVE') throw new Error('Not a WAV file.');
  let format = 0;
  let n = 0;
  let sampleRate = 0;
  let bits = 0;
  let at = 12;
  while (at + 8 <= bytes.byteLength) {
    const id = tag(at);
    const size = v.getUint32(at + 4, true);
    const body = at + 8;
    if (id === 'fmt ') {
      format = v.getUint16(body, true);
      n = v.getUint16(body + 2, true);
      sampleRate = v.getUint32(body + 4, true);
      bits = v.getUint16(body + 14, true);
    } else if (id === 'data') {
      const float = format === 3 && bits === 32;
      if (!float && !(format === 1 && bits === 16)) throw new Error('Only 16-bit PCM and 32-bit float WAV are supported.');
      const step = bits / 8;
      const frames = Math.floor(Math.min(size, bytes.byteLength - body) / (step * n));
      const channels = Array.from({ length: n }, () => new Float32Array(frames));
      for (let i = 0; i < frames; i++) {
        for (let c = 0; c < n; c++) {
          const p = body + (i * n + c) * step;
          channels[c]![i] = float ? v.getFloat32(p, true) : v.getInt16(p, true) / 32768;
        }
      }
      return { sampleRate, channels };
    }
    at = body + size + (size & 1);
  }
  throw new Error('This WAV file has no audio data.');
}
