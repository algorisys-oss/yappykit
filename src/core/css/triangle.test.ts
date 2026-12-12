import { describe, expect, it } from 'vitest';
import { triangleCss, TRIANGLE_DIRECTIONS } from './triangle';

describe('triangleCss', () => {
  it('draws an upward triangle with borders: coloured bottom, transparent sides', () => {
    const css = triangleCss({ direction: 'up', width: 40, height: 30, color: '#ff0000' }, 'border');
    expect(css).toContain('width: 0;');
    expect(css).toContain('border-left: 20px solid transparent;');
    expect(css).toContain('border-right: 20px solid transparent;');
    expect(css).toContain('border-bottom: 30px solid #ff0000;');
  });

  it('draws a corner triangle with two borders', () => {
    const css = triangleCss({ direction: 'top-left', width: 40, height: 30, color: '#000000' }, 'border');
    expect(css).toContain('border-top: 30px solid #000000;');
    expect(css).toContain('border-right: 40px solid transparent;');
  });

  it('draws the same shapes with clip-path', () => {
    const css = triangleCss({ direction: 'right', width: 40, height: 30, color: '#00f' }, 'clip-path');
    expect(css).toContain('width: 40px;');
    expect(css).toContain('height: 30px;');
    expect(css).toContain('clip-path: polygon(0 0, 100% 50%, 0 100%);');
  });

  it('covers eight directions', () => {
    expect(TRIANGLE_DIRECTIONS).toHaveLength(8);
    for (const d of TRIANGLE_DIRECTIONS) {
      expect(triangleCss({ direction: d, width: 10, height: 10, color: '#000' }, 'border')).toMatch(/solid #000/);
      expect(triangleCss({ direction: d, width: 10, height: 10, color: '#000' }, 'clip-path')).toMatch(/clip-path: polygon/);
    }
  });
});
