/**
 * One entry point for the colour-removal tools, so a single worker serves all
 * of their pages and the page can run the same call on a small preview.
 */
import type { Raster } from '../pixels/raster';
import type { Box } from '../geometry/plan';
import { removeColour, type RemoveOptions } from './remove';
import { chromaKey, type ChromaOptions } from './chroma';
import { extractSignature, type SignatureOptions } from './signature';
import { cleanThumb, type ThumbOptions } from './thumb';

export type KeyoutRequest =
  | { kind: 'remove'; raster: Raster; options: RemoveOptions }
  | { kind: 'chroma'; raster: Raster; options: ChromaOptions }
  | { kind: 'signature'; raster: Raster; options: SignatureOptions }
  | { kind: 'thumb'; raster: Raster; options: ThumbOptions };

export interface KeyoutReply {
  raster: Raster;
  /** Share of the pixels made fully transparent (remove), or found as ink (signature). */
  share: number;
  /** The part of the source kept, when the signature was cropped. */
  box?: Box;
}

export function runKeyout(r: KeyoutRequest): KeyoutReply {
  const total = r.raster.width * r.raster.height;
  if (r.kind === 'remove') {
    const out = removeColour(r.raster, r.options);
    return { raster: out.raster, share: out.cleared / total };
  }
  if (r.kind === 'chroma') {
    const raster = chromaKey(r.raster, r.options);
    let clear = 0;
    for (let i = 3; i < raster.data.length; i += 4) if (raster.data[i] === 0) clear++;
    return { raster, share: clear / total };
  }
  if (r.kind === 'thumb') {
    const out = cleanThumb(r.raster, r.options);
    return { raster: out.raster, share: out.inked / total, box: out.box };
  }
  const out = extractSignature(r.raster, r.options);
  return { raster: out.raster, share: out.inked / total, box: out.box };
}
