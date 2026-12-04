/**
 * The 8-point grid: snapping a size to it, and a column layout whose columns
 * land on it.
 *
 * A column grid has a fixed container, side margins and gutters; the columns
 * get what is left. That rarely divides into whole grid units, so the useful
 * answer is the nearest container width where it does.
 */
import { cssRule } from './rule';

export function snapToGrid(value: number, unit: number): { below: number; above: number; nearest: number; onGrid: boolean } {
  if (!(unit > 0)) throw new Error('The grid must be more than zero pixels.');
  const below = Math.floor(value / unit + 1e-9) * unit;
  const above = Math.ceil(value / unit - 1e-9) * unit;
  return { below, above, nearest: Math.round(value / unit) * unit, onGrid: below === above };
}

export interface ColumnSpec {
  container: number;
  columns: number;
  gutter: number;
  /** Space on each side, inside the container. */
  margin: number;
}

export interface ColumnGrid {
  /** Container less both margins. */
  content: number;
  column: number;
  onGrid: boolean;
  /** Width of 1, 2, ... columns with the gutters between them. */
  spans: number[];
  /** The nearest container widths, below and above, whose columns are whole grid units. */
  smaller: { container: number; column: number } | null;
  larger: { container: number; column: number };
}

export function columnGrid(s: ColumnSpec & { unit: number }): ColumnGrid {
  if (!(Number.isInteger(s.columns) && s.columns >= 1 && s.columns <= 48)) throw new Error('Choose 1 to 48 columns.');
  if (!(s.container > 0 && s.gutter >= 0 && s.margin >= 0 && s.unit > 0)) {
    throw new Error('The container and grid must be more than zero, and gutters and margins zero or more.');
  }
  const content = s.container - 2 * s.margin;
  const fixed = s.gutter * (s.columns - 1) + 2 * s.margin;
  const column = (content - s.gutter * (s.columns - 1)) / s.columns;
  if (!(column > 0)) throw new Error('The gutters and margins leave no room for the columns. Make them smaller or the container wider.');
  const snap = snapToGrid(column, s.unit);
  const at = (col: number) => ({ container: col * s.columns + fixed, column: col });
  const lower = snap.onGrid ? column - s.unit : snap.below;
  const upper = snap.onGrid ? column + s.unit : snap.above;
  return {
    content,
    column,
    onGrid: snap.onGrid,
    spans: Array.from({ length: s.columns }, (_, i) => (i + 1) * column + i * s.gutter),
    smaller: lower > 0 ? at(lower) : null,
    larger: at(upper),
  };
}

export function columnGridCss(s: ColumnSpec): string {
  return cssRule('.grid', [
    'display: grid',
    `grid-template-columns: repeat(${s.columns}, minmax(0, 1fr))`,
    `column-gap: ${s.gutter}px`,
    // So max-width counts the margins too, as the container width above does.
    'box-sizing: border-box',
    `max-width: ${s.container}px`,
    'margin-inline: auto',
    ...(s.margin > 0 ? [`padding-inline: ${s.margin}px`] : []),
  ]);
}
