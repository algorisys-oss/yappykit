/**
 * White, pink and brown noise, as samples.
 *
 * White has equal power per hertz, so it sounds like hiss. Pink falls 3 dB per
 * octave (equal power per octave, the way the ear groups pitch) and is the
 * usual test signal for speakers. Brown falls 6 dB per octave: a low rumble.
 * Pink uses Paul Kellet's refined filter, accurate to about 0.05 dB above 9 Hz;
 * brown is white noise through a slightly leaky integrator, so it cannot drift
 * away from zero.
 */

export type NoiseColour = 'white' | 'pink' | 'brown';

/** Every colour is scaled to this RMS (about -14 dBFS), so switching keeps the level. */
export const NOISE_RMS = 0.2;

/** mulberry32: small, fast and seedable, so tests can repeat a run. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function noiseSamples(colour: NoiseColour, length: number, random: () => number = Math.random): Float32Array {
  const x = new Float32Array(length);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  let last = 0;
  for (let i = 0; i < length; i++) {
    const w = random() * 2 - 1;
    if (colour === 'white') x[i] = w;
    else if (colour === 'pink') {
      b0 = 0.99886 * b0 + w * 0.0555179;
      b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.969 * b2 + w * 0.153852;
      b3 = 0.8665 * b3 + w * 0.3104856;
      b4 = 0.55 * b4 + w * 0.5329522;
      b5 = -0.7616 * b5 - w * 0.016898;
      x[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362;
      b6 = w * 0.115926;
    } else {
      last = (last + 0.02 * w) / 1.02;
      x[i] = last;
    }
  }
  // Remove any DC the filters left, then scale to the shared level.
  const mean = x.reduce((a, v) => a + v, 0) / (length || 1);
  let sq = 0;
  for (let i = 0; i < length; i++) {
    x[i] = x[i]! - mean;
    sq += x[i]! * x[i]!;
  }
  const gain = sq > 0 ? NOISE_RMS / Math.sqrt(sq / length) : 0;
  for (let i = 0; i < length; i++) x[i] = Math.max(-1, Math.min(1, x[i]! * gain));
  return x;
}

/**
 * Fold the last `fade` samples over the first ones, so the result loops with
 * no click: the end now runs straight on into the start.
 */
export function makeLoopable(x: Float32Array, fade: number): Float32Array {
  const out = x.slice(0, x.length - fade);
  const tail = x.length - fade;
  for (let i = 0; i < fade; i++) {
    const a = i / fade;
    // Equal-power fade, since the two halves are uncorrelated noise.
    out[i] = x[i]! * Math.sin((a * Math.PI) / 2) + x[tail + i]! * Math.cos((a * Math.PI) / 2);
  }
  return out;
}
