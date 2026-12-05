import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pixelDifference } from './compare';
import { optimizeSvg } from './optimize';
import { inspectSvg } from './inspect';

const px = (...rgba: number[]) => new Uint8ClampedArray(rgba);

describe('pixelDifference', () => {
  it('counts pixels whose colour moved past the tolerance', () => {
    const a = px(0, 0, 0, 255, 100, 100, 100, 255);
    const b = px(0, 0, 0, 255, 140, 100, 100, 255);
    expect(pixelDifference(a, b, 32)).toEqual({ differing: 1, total: 2 });
    expect(pixelDifference(a, b, 64)).toEqual({ differing: 0, total: 2 });
  });

  it('treats any two fully transparent pixels as the same', () => {
    expect(pixelDifference(px(255, 0, 0, 0), px(0, 0, 255, 0))).toEqual({ differing: 0, total: 1 });
  });
});

describe('the fixture, end to end', () => {
  const src = readFileSync(resolve(__dirname, '../../../tests/e2e/fixtures/sample.svg'), 'utf8');

  it('optimises the sample without losing the used gradient or the title', () => {
    const r = optimizeSvg(src, { precision: 3 });
    expect(r.output).not.toContain('<!--');
    expect(r.output).not.toContain('metadata');
    expect(r.output).not.toContain('inkscape');
    expect(r.output).not.toContain('unused-glow');
    expect(r.output).toContain('id="sky"');
    expect(r.output).toContain('<title>Sample badge</title>');
    expect(r.output).toContain('fill="#fc0"');
    expect(r.output).toContain('d="M70.123 52.988L104.556 52.988L87.333 22.111Z"');
    expect(r.after).toBeLessThan(r.before / 2);
    // A second pass finds nothing left to do.
    expect(optimizeSvg(r.output, { precision: 3 }).output).toBe(r.output);
  });

  it('inspects the sample', () => {
    const r = inspectSvg(src);
    expect(r.size).toEqual({ width: 120, height: 80 });
    expect(r.ids).toEqual(['sky', 'unused-glow']);
    expect(r.risks).toEqual([]);
  });
});
