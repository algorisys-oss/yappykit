/**
 * Yappy, the YappyKit dog: a small pawn on a round base (docs/DESIGN.md).
 *
 * Inline SVG, coloured from the theme's --yk-dog-* tokens, so a theme can
 * recolour him and he costs no request. Decorative by default; pass `label`
 * when he carries meaning on his own.
 *
 * The same artwork is emitted as a string by `yappySvg` for the prerendered
 * pages, which have no Solid runtime; components/Yappy.tsx draws it in Solid.
 */
export const YAPPY_PATHS = `
<ellipse cx="32" cy="66" rx="22" ry="6.5" fill="var(--yk-board-edge)" stroke="var(--yk-dog-line)" stroke-width="2.5"/>
<path d="M47 55 C56 53 58 44 53 39" fill="none" stroke="var(--yk-dog-line)" stroke-width="4" stroke-linecap="round"/>
<path d="M47 55 C56 53 58 44 53 39" fill="none" stroke="var(--yk-dog)" stroke-width="2" stroke-linecap="round"/>
<path d="M17 63 C15 47 21 37 32 37 C43 37 49 47 47 63 Z" fill="var(--yk-dog)" stroke="var(--yk-dog-line)" stroke-width="2.5" stroke-linejoin="round"/>
<ellipse cx="25.5" cy="62.5" rx="5" ry="3" fill="var(--yk-dog-muzzle)" stroke="var(--yk-dog-line)" stroke-width="2"/>
<ellipse cx="38.5" cy="62.5" rx="5" ry="3" fill="var(--yk-dog-muzzle)" stroke="var(--yk-dog-line)" stroke-width="2"/>
<path d="M21 40.5 Q32 46.5 43 40.5" fill="none" stroke="var(--yk-cat-pdf)" stroke-width="3.5" stroke-linecap="round"/>
<circle cx="32" cy="45.5" r="2.6" fill="var(--yk-cat-text)" stroke="var(--yk-dog-line)" stroke-width="1.5"/>
<path d="M19 15 C11 17 9 31 15 37 C20 33 21 25 23 19 Z" fill="var(--yk-dog-ear)" stroke="var(--yk-dog-line)" stroke-width="2.5" stroke-linejoin="round"/>
<circle cx="32" cy="25" r="15" fill="var(--yk-dog)" stroke="var(--yk-dog-line)" stroke-width="2.5"/>
<path d="M45 15 C53 17 55 31 49 37 C44 33 43 25 41 19 Z" fill="var(--yk-dog-ear)" stroke="var(--yk-dog-line)" stroke-width="2.5" stroke-linejoin="round"/>
<ellipse cx="32" cy="31" rx="8.5" ry="6.2" fill="var(--yk-dog-muzzle)"/>
<ellipse cx="32" cy="27.6" rx="3.3" ry="2.4" fill="var(--yk-dog-line)"/>
<circle cx="25.5" cy="21.5" r="2.3" fill="var(--yk-dog-line)"/><circle cx="26.2" cy="20.8" r=".8" fill="#fff"/>
<circle cx="38.5" cy="21.5" r="2.3" fill="var(--yk-dog-line)"/><circle cx="39.2" cy="20.8" r=".8" fill="#fff"/>
<path d="M28.5 31.5 Q32 35 35.5 31.5" fill="none" stroke="var(--yk-dog-line)" stroke-width="1.8" stroke-linecap="round"/>
<path d="M30.6 33.4 Q32 38.4 33.4 33.4 Z" fill="#ff6b81" stroke="var(--yk-dog-line)" stroke-width="1.2"/>`;

/** The prerender's copy of the same drawing. */
export function yappySvg(cls = '', label = ''): string {
  const a11y = label ? `role="img" aria-label="${label.replace(/"/g, '&quot;')}"` : 'aria-hidden="true"';
  return `<svg viewBox="0 0 64 74" class="${cls}" ${a11y}>${YAPPY_PATHS}</svg>`;
}

