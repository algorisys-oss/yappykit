/**
 * The container and the sample rate, read from a file's first bytes.
 *
 * decodeAudioData resamples to its context's rate, so decoding a 16 kHz file
 * on an ordinary 48 kHz AudioContext gives 48 kHz samples and a wrong sample
 * rate on screen. Reading the rate from the header first lets the page decode
 * on an OfflineAudioContext at the file's own rate, which returns the samples
 * unchanged. Anything not recognised here is decoded at 48 kHz and the page
 * says the original rate is unknown.
 */

export interface Sniffed {
  format: string | null;
  sampleRate: number | null;
}

const MP3_RATES: Record<number, readonly number[]> = {
  3: [44100, 48000, 32000], // MPEG-1
  2: [22050, 24000, 16000], // MPEG-2
  0: [11025, 12000, 8000], // MPEG-2.5
};
const AAC_RATES = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000, 7350];

export function sniffAudio(b: Uint8Array): Sniffed {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const tag = (at: number, s: string) => at + s.length <= b.length && [...s].every((c, i) => b[at + i] === c.charCodeAt(0));

  if (tag(0, 'RIFF') && tag(8, 'WAVE')) {
    for (let at = 12; at + 16 <= b.length; at += 8 + v.getUint32(at + 4, true) + (v.getUint32(at + 4, true) & 1))
      if (tag(at, 'fmt ')) return { format: 'WAV', sampleRate: v.getUint32(at + 12, true) };
    return { format: 'WAV', sampleRate: null };
  }
  if (tag(0, 'fLaC') && b.length >= 21)
    return { format: 'FLAC', sampleRate: (b[18]! << 12) | (b[19]! << 4) | (b[20]! >> 4) };
  if (tag(0, 'OggS') && b.length > 27) {
    const packet = 27 + b[26]!;
    if (b[packet] === 1 && tag(packet + 1, 'vorbis') && packet + 16 <= b.length)
      return { format: 'Ogg Vorbis', sampleRate: v.getUint32(packet + 12, true) };
    // Opus always decodes at 48 kHz, whatever rate the recording started at.
    if (tag(packet, 'OpusHead')) return { format: 'Opus', sampleRate: 48000 };
    return { format: 'Ogg', sampleRate: null };
  }
  if (tag(4, 'ftyp')) {
    for (let i = 8; i + 30 <= b.length; i++)
      if (tag(i, 'mp4a')) return { format: 'M4A', sampleRate: v.getUint16(i + 28) };
    return { format: 'M4A', sampleRate: null };
  }
  if (b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) return { format: 'WebM', sampleRate: null };

  let at = 0;
  if (tag(0, 'ID3') && b.length >= 10) at = 10 + ((b[6]! << 21) | (b[7]! << 14) | (b[8]! << 7) | b[9]!);
  // Only the first frame is trusted: scanning on for a sync word finds false ones in any binary file.
  if (at + 4 <= b.length && b[at] === 0xff && (b[at + 1]! & 0xe0) === 0xe0) {
    const h = b[at + 1]!;
    if ((h & 0xf6) === 0xf0) {
      const rate = AAC_RATES[(b[at + 2]! >> 2) & 0x0f];
      return { format: 'AAC', sampleRate: rate ?? null };
    }
    const version = (h >> 3) & 3;
    const layer = (h >> 1) & 3;
    const rate = MP3_RATES[version]?.[(b[at + 2]! >> 2) & 3];
    if (layer !== 0 && rate) return { format: layer === 1 ? 'MP3' : 'MPEG audio', sampleRate: rate };
  }
  return { format: null, sampleRate: null };
}
