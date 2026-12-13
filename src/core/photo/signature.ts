/**
 * Signature uploads for exam and job forms.
 *
 * Each form states two things about the signature: its pixel size (often) and
 * a file-size range, minimum AND maximum. The maximum is what every resizer
 * aims at. The minimum is the one that catches people out: a clean 140 x 60
 * signature on white is 3 to 6 KB even at the best JPEG quality, so a portal
 * that asks for 10 to 20 KB refuses it, and lowering the quality only makes it
 * smaller. The pixels cannot be the answer when the pixel size is fixed.
 *
 * So the bytes are made up another way: comment segments (JPEG marker COM,
 * 0xFFFE) are added after the start of the file. Every decoder skips them,
 * the picture is byte for byte the same, and the file reaches the minimum.
 * The page says when it has done this. A portal's minimum exists to refuse
 * over-compressed, unreadable scans; a best-quality file is not that.
 *
 * Presets carry their source and the date they were checked, like the
 * passport presets, because notifications change from one cycle to the next.
 */

export interface SignaturePreset {
  id: string;
  label: string;
  /** Exact output pixels, or null to keep the signature's own shape at KEEP_SHAPE_WIDTH. */
  width: number | null;
  height: number | null;
  minKb: number;
  maxKb: number;
  sourceUrl: string;
  lastVerified: string;
}

/** Wide enough to stay crisp when a portal shows it at its own size; small enough for a 4 KB floor. */
export const KEEP_SHAPE_WIDTH = 600;

export const SIGNATURE_PRESETS: readonly SignaturePreset[] = [
  {
    id: 'banking',
    label: 'IBPS, SBI, RRB banks: 140 × 60 px, 10 to 20 KB',
    width: 140,
    height: 60,
    minKb: 10,
    maxKb: 20,
    sourceUrl: 'https://www.ibps.in/',
    lastVerified: '2026-12-12',
  },
  {
    id: 'ssc',
    label: 'SSC: 10 to 20 KB',
    width: null,
    height: null,
    minKb: 10,
    maxKb: 20,
    sourceUrl: 'https://ssc.gov.in/',
    lastVerified: '2026-12-12',
  },
  {
    id: 'upsc',
    label: 'UPSC: 20 to 100 KB',
    width: null,
    height: null,
    minKb: 20,
    maxKb: 100,
    sourceUrl: 'https://upsconline.nic.in/',
    lastVerified: '2026-12-12',
  },
  {
    id: 'neet',
    label: 'NEET UG (NTA): 4 to 30 KB',
    width: null,
    height: null,
    minKb: 4,
    maxKb: 30,
    sourceUrl: 'https://neet.nta.nic.in/',
    lastVerified: '2026-12-12',
  },
];

/**
 * Thumb impressions: the left thumb in black or blue ink on white paper.
 * Banks (IBPS, SBI, RBI and the banks that follow their format) give
 * 240 x 240 pixels at 200 DPI and 20 to 50 KB; NTA's NEET UG gives only
 * a file size. A solid over-inked print is common, so these go through the
 * thumb clean-up (keyout/thumb), never the signature one.
 */
export const THUMB_PRESETS: readonly SignaturePreset[] = [
  {
    id: 'banking',
    label: 'IBPS, SBI, RBI banks: 240 × 240 px, 20 to 50 KB',
    width: 240,
    height: 240,
    minKb: 20,
    maxKb: 50,
    sourceUrl: 'https://www.ibps.in/',
    lastVerified: '2026-12-13',
  },
  {
    id: 'neet',
    label: 'NEET UG (NTA): 10 to 200 KB',
    width: null,
    height: null,
    minKb: 10,
    maxKb: 200,
    sourceUrl: 'https://neet.nta.nic.in/',
    lastVerified: '2026-12-13',
  },
];

/**
 * The bytes to aim between. Portals count a kilobyte as 1,000 or 1,024 bytes
 * and do not say which, so the maximum is read the strict way (1,000) and the
 * minimum the strict way too (1,024). A file inside both passes either portal.
 */
export function budgetOf(limits: { minKb: number; maxKb: number }): { min: number; max: number } {
  return { min: Math.round(limits.minKb * 1024), max: Math.round(limits.maxKb * 1000) };
}

/** The output pixels for a signature of `ink` size under this preset. */
export function outputSize(preset: Pick<SignaturePreset, 'width' | 'height'>, ink: { width: number; height: number }): { width: number; height: number } {
  if (preset.width && preset.height) return { width: preset.width, height: preset.height };
  const width = Math.min(KEEP_SHAPE_WIDTH, ink.width);
  return { width, height: Math.max(1, Math.round((ink.height * width) / ink.width)) };
}

const COM = 0xfe;
/** A segment's length field counts itself, so a segment is 2 marker bytes plus 2 to 65,535. */
const MAX_SEGMENT = 2 + 0xffff;
const MIN_SEGMENT = 2 + 2;

/** `bytes` grown to exactly `size` with comment segments after SOI. Returned as is when it is already that big. */
export function padJpeg(bytes: Uint8Array, size: number): Uint8Array {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) throw new Error('Only a JPEG can be padded.');
  let gap = size - bytes.byteLength;
  if (gap <= 0) return bytes;
  // A gap of 1 to 3 bytes cannot be a segment, so aim a few bytes over rather than under a minimum.
  if (gap < MIN_SEGMENT) gap = MIN_SEGMENT;

  const pieces: number[] = [];
  while (gap > 0) {
    let piece = Math.min(gap, MAX_SEGMENT);
    // Never leave a remainder too small to be a segment: take it out of this one.
    if (gap - piece > 0 && gap - piece < MIN_SEGMENT) piece -= MIN_SEGMENT;
    pieces.push(piece);
    gap -= piece;
  }

  const out = new Uint8Array(bytes.byteLength + pieces.reduce((a, b) => a + b, 0));
  out.set(bytes.subarray(0, 2), 0);
  let at = 2;
  for (const piece of pieces) {
    const length = piece - 2;
    out[at] = 0xff;
    out[at + 1] = COM;
    out[at + 2] = length >> 8;
    out[at + 3] = length & 0xff;
    // The body stays zero: nothing about the file or its maker is written into it.
    at += piece;
  }
  out.set(bytes.subarray(2), at);
  return out;
}

/** `my scan.jpg` becomes `my scan-signature-140x60.jpg`. */
export function signatureName(source: string, size: { width: number; height: number }, word = 'signature'): string {
  const dot = source.lastIndexOf('.');
  const stem = (dot > 0 ? source.slice(0, dot) : source).trim() || word;
  return `${stem}-${word}-${size.width}x${size.height}.jpg`;
}
