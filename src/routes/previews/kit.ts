/**
 * Shared by the per-tool card pictures in this folder (one module per tool,
 * mapped to its key in ../tool-previews). Inline SVG, colours only from the
 * theme tokens, so a card follows light and dark like the rest of the page.
 */
export const C = {
  accent: 'var(--zen-color-primary)',
  accentSoft: 'var(--zen-color-primary-soft)',
  muted: 'var(--zen-color-muted-fg)',
  border: 'var(--zen-color-border)',
  fg: 'var(--zen-color-foreground)',
  paper: 'var(--zen-color-background)',
} as const;

/** The viewBox every card picture uses, so they line up in a grid. */
export const VIEWBOX = '0 0 200 104';

export const MONO = 'ui-monospace, monospace';
