import { describe, expect, it } from 'vitest';
import { PATTERNS, patternDeclarations, type PatternSpec } from './pattern';

const base: PatternSpec = { kind: 'stripes', fg: '#1b1f3b', bg: '#ffffff', size: 20, weight: 4, angle: 45 };

describe('patternDeclarations', () => {
  it('draws stripes as one repeating gradient, the period being the size', () => {
    expect(patternDeclarations(base)).toBe(
      'background-color: #ffffff;\nbackground-image: repeating-linear-gradient(45deg, #1b1f3b 0 4px, transparent 4px 20px);',
    );
  });

  it('draws dots as a circle per tile, a weight wide', () => {
    expect(patternDeclarations({ ...base, kind: 'dots', weight: 6 })).toBe(
      'background-color: #ffffff;\nbackground-image: radial-gradient(circle, #1b1f3b 3px, transparent 3.5px);\nbackground-size: 20px 20px;',
    );
  });

  it('draws checks with squares half the repeat', () => {
    expect(patternDeclarations({ ...base, kind: 'checks' })).toBe(
      'background-color: #ffffff;\nbackground-image: conic-gradient(#1b1f3b 25%, transparent 0 50%, #1b1f3b 0 75%, transparent 0);\nbackground-size: 20px 20px;',
    );
  });

  it('draws a grid as two sets of lines', () => {
    expect(patternDeclarations({ ...base, kind: 'grid', weight: 1 })).toBe(
      'background-color: #ffffff;\nbackground-image: linear-gradient(#1b1f3b 1px, transparent 1px), linear-gradient(90deg, #1b1f3b 1px, transparent 1px);\nbackground-size: 20px 20px;',
    );
  });

  it('offsets the zigzag layers by half a tile', () => {
    const css = patternDeclarations({ ...base, kind: 'zigzag' });
    expect(css).toContain('linear-gradient(135deg, #1b1f3b 25%, transparent 25%), linear-gradient(225deg, #1b1f3b 25%, transparent 25%)');
    expect(css).toContain('background-position: -10px 0, -10px 0, 0 0, 0 0;');
  });

  it('gives every layer list and position list the same length', () => {
    for (const { value } of PATTERNS) {
      const css = patternDeclarations({ ...base, kind: value });
      const layers = /background-image: (.*);/.exec(css)![1]!.split(/,\s*(?=(?:repeating-)?(?:linear|radial|conic)-gradient)/).length;
      const pos = /background-position: (.*);/.exec(css);
      if (pos) expect(pos[1]!.split(',').length).toBe(layers);
    }
  });

  it('keeps the weight inside the tile, so a line never swallows the gap', () => {
    expect(patternDeclarations({ ...base, weight: 50 })).toContain('#1b1f3b 0 19px, transparent 19px 20px');
  });
});
