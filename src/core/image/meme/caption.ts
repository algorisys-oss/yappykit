/**
 * Fitting meme text to the picture.
 *
 * Classic meme text is as big as it can be while still fitting the width.
 * Long captions first wrap onto a second line, because two big lines read
 * better than one tiny one, and only then shrink. The measuring is passed in
 * (canvas measureText on the page), so the fitting itself is plain arithmetic
 * that can be tested exactly.
 */

/**
 * Impact is on Windows and macOS. Android and most Linux systems lack it and
 * fall back down this list; no web font is loaded, so nothing is fetched.
 */
export const MEME_FONT = "Impact, Haettenschweiler, 'Arial Narrow Bold', 'Arial Black', 'Helvetica Neue', Arial, sans-serif";

export const LINE_HEIGHT = 1.1;

export type Measure = (text: string, size: number) => number;

export interface Caption {
  lines: string[];
  size: number;
}

function wrap(paragraphs: readonly string[], width: number, size: number, measure: Measure): string[] {
  const lines: string[] = [];
  for (const para of paragraphs) {
    const words = para.split(/\s+/).filter(Boolean);
    let line = '';
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (line && measure(next, size) > width) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    if (line) lines.push(line);
  }
  return lines;
}

/** The largest size, from max down to min, at which the text fits in `maxLines` lines of `width`. */
export function layoutCaption(
  text: string,
  width: number,
  measure: Measure,
  limits: { max: number; min: number; maxLines: number },
): Caption {
  const paragraphs = text.split('\n').map((p) => p.trim()).filter(Boolean);
  if (paragraphs.length === 0) return { lines: [], size: limits.max };
  // Lines the user broke by hand always count as allowed.
  const maxLines = Math.max(limits.maxLines, paragraphs.length);
  for (let size = limits.max; size >= limits.min; size--) {
    const lines = wrap(paragraphs, width, size, measure);
    if (lines.length <= maxLines && lines.every((l) => measure(l, size) <= width)) return { lines, size };
  }
  // Too long even at the smallest size: wrap onto as many lines as it takes rather than lose words.
  return { lines: wrap(paragraphs, width, limits.min, measure), size: limits.min };
}

/** The top edge of each line, drawn with textBaseline 'top'. */
export function linePositions(count: number, size: number, height: number, where: 'top' | 'bottom'): number[] {
  const margin = Math.round(height * 0.03);
  const step = Math.round(size * LINE_HEIGHT);
  return Array.from({ length: count }, (_, i) => (where === 'top' ? margin + i * step : height - margin - (count - i) * step));
}

/** The largest text is an eighth of the picture's height; the smallest stays legible. */
export function sizeLimits(height: number): { max: number; min: number } {
  const min = Math.max(8, Math.round(height / 50));
  return { max: Math.max(10, Math.round(height / 8)), min };
}

/** The black outline. A canvas stroke is centred on the edge, so half of it shows outside the letters. */
export function outlineWidth(size: number): number {
  return Math.max(1, Math.round(size / 8));
}
