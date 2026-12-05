/**
 * A minimal WAV writer: 16-bit PCM, little-endian, channels interleaved.
 *
 * 16-bit rather than float because every player and editor opens it, and a
 * microphone recording has no detail below 16 bits to lose.
 */
export function encodeWav(channels: Float32Array[], sampleRate: number): ArrayBuffer {
  if (channels.length === 0) throw new Error('A WAV file needs at least one channel.');
  const frames = channels[0]!.length;
  if (channels.some((c) => c.length !== frames)) throw new Error('Every channel must have the same number of samples.');

  const n = channels.length;
  const dataBytes = frames * n * 2;
  const buf = new ArrayBuffer(44 + dataBytes);
  const v = new DataView(buf);
  const ascii = (at: number, s: string) => {
    for (let i = 0; i < s.length; i++) v.setUint8(at + i, s.charCodeAt(i));
  };

  ascii(0, 'RIFF');
  v.setUint32(4, 36 + dataBytes, true);
  ascii(8, 'WAVE');
  ascii(12, 'fmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, n, true);
  v.setUint32(24, sampleRate, true);
  v.setUint32(28, sampleRate * n * 2, true);
  v.setUint16(32, n * 2, true);
  v.setUint16(34, 16, true);
  ascii(36, 'data');
  v.setUint32(40, dataBytes, true);

  let at = 44;
  for (let i = 0; i < frames; i++) {
    for (let c = 0; c < n; c++) {
      const x = Math.max(-1, Math.min(1, channels[c]![i]!));
      // Asymmetric scale: int16 reaches -32768 but only +32767.
      v.setInt16(at, Math.round(x < 0 ? x * 0x8000 : x * 0x7fff), true);
      at += 2;
    }
  }
  return buf;
}
