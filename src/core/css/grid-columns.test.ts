import { describe, it, expect } from 'vitest';
import { columnGrid, columnGridCss, snapToGrid } from './grid-columns';

describe('snapToGrid', () => {
  it('gives the grid lines either side and the nearest', () => {
    expect(snapToGrid(13, 8)).toEqual({ below: 8, above: 16, nearest: 16, onGrid: false });
    expect(snapToGrid(11, 8)).toEqual({ below: 8, above: 16, nearest: 8, onGrid: false });
    expect(snapToGrid(24, 8)).toEqual({ below: 24, above: 24, nearest: 24, onGrid: true });
  });

  it('rounds a tie up', () => {
    expect(snapToGrid(12, 8).nearest).toBe(16);
  });

  it('refuses a grid of zero', () => {
    expect(() => snapToGrid(12, 0)).toThrow('more than zero');
  });
});

describe('columnGrid', () => {
  it('works out the column width from the container, gutters and margins', () => {
    const g = columnGrid({ container: 1200, columns: 12, gutter: 24, margin: 0, unit: 8 });
    expect(g.column).toBe(78);
    expect(g.content).toBe(1200);
    expect(g.onGrid).toBe(false);
    expect(g.spans[0]).toBe(78);
    expect(g.spans[5]).toBe(6 * 78 + 5 * 24);
    expect(g.spans[11]).toBe(1200);
  });

  it('suggests the nearest containers whose columns land on the grid', () => {
    const g = columnGrid({ container: 1200, columns: 12, gutter: 24, margin: 0, unit: 8 });
    expect(g.smaller).toEqual({ container: 1128, column: 72 });
    expect(g.larger).toEqual({ container: 1224, column: 80 });
  });

  it('takes the side margins off first', () => {
    const g = columnGrid({ container: 1200, columns: 12, gutter: 24, margin: 32, unit: 8 });
    expect(g.content).toBe(1136);
    expect(g.column).toBeCloseTo(72.667, 3);
    expect(g.smaller).toEqual({ container: 1192, column: 72 });
  });

  it('says so when the gutters leave no room', () => {
    expect(() => columnGrid({ container: 300, columns: 12, gutter: 32, margin: 0, unit: 8 })).toThrow('no room');
  });
});

describe('columnGridCss', () => {
  it('writes a CSS grid that matches', () => {
    expect(columnGridCss({ container: 1200, columns: 12, gutter: 24, margin: 32 })).toBe(
      [
        '.grid {',
        '  display: grid;',
        '  grid-template-columns: repeat(12, minmax(0, 1fr));',
        '  column-gap: 24px;',
        '  box-sizing: border-box;',
        '  max-width: 1200px;',
        '  margin-inline: auto;',
        '  padding-inline: 32px;',
        '}',
      ].join('\n'),
    );
  });
});
