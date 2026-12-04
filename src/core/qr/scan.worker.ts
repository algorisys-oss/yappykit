import jsQR from 'jsqr';
import { serve } from '../workers/once';

export interface ScanRequest {
  pixels: Uint8ClampedArray;
  width: number;
  height: number;
}

/**
 * Looks for a QR code in one frame of RGBA pixels, off the main thread. In:
 * ScanRequest. Out: the text, or null. jsQR walks every pixel several times,
 * so a large photo would freeze the page for a noticeable moment if run there.
 * The camera loop sends frame after frame to the same worker, which `serve`
 * allows: it answers every message, not just the first.
 */
serve<ScanRequest, string | null>((r) => jsQR(r.pixels, r.width, r.height, { inversionAttempts: 'attemptBoth' })?.data ?? null);
