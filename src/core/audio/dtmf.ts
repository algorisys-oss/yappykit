/**
 * DTMF: the two tones a telephone keypad sends for each key.
 *
 * Every key is one frequency from its row plus one from its column (ITU-T
 * Q.23). The pairs were chosen so no tone is a harmonic of another, which is
 * how an exchange tells a key from a voice.
 */

const LOW = [697, 770, 852, 941] as const;
const HIGH = [1209, 1336, 1477, 1633] as const;

/** Rows by low tone, columns by high tone. A to D exist on military and some radio pads. */
export const KEYPAD = [
  ['1', '2', '3', 'A'],
  ['4', '5', '6', 'B'],
  ['7', '8', '9', 'C'],
  ['*', '0', '#', 'D'],
] as const;

/** Long enough for any decoder (the standard asks for 40 ms) and easy to hear. */
export const TONE_S = 0.12;
export const GAP_S = 0.08;

export function dtmfPair(key: string): { low: number; high: number } | null {
  for (let r = 0; r < 4; r++) {
    const c = (KEYPAD[r] as readonly string[]).indexOf(key);
    if (c >= 0) return { low: LOW[r]!, high: HIGH[c]! };
  }
  return null;
}

const LETTERS: Record<string, string> = {};
for (const [digit, letters] of Object.entries({ 2: 'ABC', 3: 'DEF', 4: 'GHI', 5: 'JKL', 6: 'MNO', 7: 'PQRS', 8: 'TUV', 9: 'WXYZ' }))
  for (const l of letters) LETTERS[l] = digit;

/**
 * The keys a typed number dials. Spacing and punctuation that people write in
 * numbers are skipped; letters dial their keypad digit, as on a phone, so
 * 1-800-FLOWERS works. That means a typed A dials 2: the A to D keys are
 * reached from the keypad buttons instead.
 */
export function parseDialString(text: string): { keys: string[]; ignored: string[] } {
  const keys: string[] = [];
  const ignored: string[] = [];
  for (const ch of text.toUpperCase()) {
    if (/[0-9*#]/.test(ch)) keys.push(ch);
    else if (LETTERS[ch]) keys.push(LETTERS[ch]);
    else if (!/[\s\-().+/]/.test(ch)) ignored.push(ch);
  }
  return { keys, ignored };
}

export interface DtmfTone {
  key: string;
  start: number;
  end: number;
  low: number;
  high: number;
}

/** Keys that are not on the pad are left out, so the result is always playable. */
export function dtmfTimeline(keys: readonly string[]): { tones: DtmfTone[]; duration: number } {
  const tones: DtmfTone[] = [];
  for (const key of keys) {
    const pair = dtmfPair(key);
    if (!pair) continue;
    const start = tones.length * (TONE_S + GAP_S);
    tones.push({ key, start, end: start + TONE_S, ...pair });
  }
  return { tones, duration: tones.length ? tones[tones.length - 1]!.end : 0 };
}
