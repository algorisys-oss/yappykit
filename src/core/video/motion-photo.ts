/**
 * The video inside an Android Motion Photo.
 *
 * Google's Motion Photo (and the older MicroVideo) is the photo with an MP4
 * appended after it; the XMP says how far from the end the video starts,
 * either as GCamera:MicroVideoOffset or as the Length of the Container item
 * whose Semantic is MotionPhoto. Samsung appends its MP4 after the marker
 * "MotionPhoto_Data". Some apps rewrite the XMP and leave the bytes, so when
 * neither points at an MP4 header, the file is scanned for one after the
 * picture. A HEIC photo starts with its own ftyp box, which is skipped.
 */
export interface EmbeddedVideo { start: number; end: number; via: 'xmp' | 'samsung' | 'scan' }

const MP4_BRANDS = new Set(['mp42', 'mp41', 'isom', 'iso2', 'iso4', 'iso5', 'iso6', 'avc1', 'qt  ', 'M4V ']);

/** Whether an MP4's first box, ftyp with a video brand, begins at `at`. */
function isMp4At(b: Uint8Array, at: number): boolean {
  if (at < 0 || at + 12 > b.length) return false;
  const size = (b[at]! << 24) | (b[at + 1]! << 16) | (b[at + 2]! << 8) | b[at + 3]!;
  const tag = String.fromCharCode(b[at + 4]!, b[at + 5]!, b[at + 6]!, b[at + 7]!);
  const brand = String.fromCharCode(b[at + 8]!, b[at + 9]!, b[at + 10]!, b[at + 11]!);
  return tag === 'ftyp' && size >= 16 && size <= 256 && MP4_BRANDS.has(brand);
}

function indexOf(b: Uint8Array, needle: string, from = 0): number {
  const n = [...needle].map((c) => c.charCodeAt(0));
  outer: for (let i = from; i <= b.length - n.length; i++) {
    for (let j = 0; j < n.length; j++) if (b[i + j] !== n[j]) continue outer;
    return i;
  }
  return -1;
}

/** The XMP packet is near the start of the file; 256 KB is generous. */
function xmpOffset(b: Uint8Array): number | null {
  const head = new TextDecoder('latin1').decode(b.subarray(0, Math.min(b.length, 256 * 1024)));
  const micro = /MicroVideoOffset="(\d+)"/.exec(head) ?? /MicroVideoOffset>(\d+)</.exec(head);
  if (micro) return Number(micro[1]);
  const item = /<Container:Item[^>]*Item:Semantic="MotionPhoto"[^>]*>/.exec(head)?.[0];
  const len = item && /Item:Length="(\d+)"/.exec(item);
  return len ? Number(len[1]) : null;
}

export function findEmbeddedVideo(b: Uint8Array): EmbeddedVideo | null {
  const offset = xmpOffset(b);
  if (offset && offset < b.length && isMp4At(b, b.length - offset)) return { start: b.length - offset, end: b.length, via: 'xmp' };
  const samsung = indexOf(b, 'MotionPhoto_Data');
  if (samsung >= 0 && isMp4At(b, samsung + 16)) return { start: samsung + 16, end: b.length, via: 'samsung' };
  // Past the first kilobyte: a HEIC photo's own ftyp sits at byte 4.
  for (let at = indexOf(b, 'ftyp', 1024); at >= 0; at = indexOf(b, 'ftyp', at + 1)) {
    if (isMp4At(b, at - 4)) return { start: at - 4, end: b.length, via: 'scan' };
  }
  return null;
}
