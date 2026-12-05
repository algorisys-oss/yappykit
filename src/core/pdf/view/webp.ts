/**
 * PDF pages as WebP: the planning half.
 *
 * The choice is what matters to the visitor: a small file or crisp text.
 * WebP's lossy mode smears the fine edges of small text first, so the top
 * preset is named for text rather than for an abstract "quality".
 */

export type WebpPresetId = 'small' | 'balanced' | 'sharp';

export const WEBP_PRESETS: ReadonlyArray<{ id: WebpPresetId; label: string; quality: number }> = [
  { id: 'small', label: 'Smallest file', quality: 0.6 },
  { id: 'balanced', label: 'Balanced', quality: 0.8 },
  { id: 'sharp', label: 'Sharpest text', quality: 0.95 },
];

export function presetById(id: WebpPresetId) {
  return WEBP_PRESETS.find((p) => p.id === id) ?? WEBP_PRESETS[1]!;
}

/** `report.pdf` page 3 becomes `report-p3.webp`. */
export function webpName(source: string, page: number): string {
  return `${source.replace(/\.pdf$/i, '')}-p${page}.webp`;
}
