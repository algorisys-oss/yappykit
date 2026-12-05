import { describe, it, expect } from 'vitest';
import { svgJob, MAX_SVG_CHARS } from './jobs';

describe('svgJob', () => {
  it('dispatches inspect, optimise and resize', () => {
    const src = '<svg width="10" height="10"><!-- x --><rect/></svg>';
    const i = svgJob({ op: 'inspect', text: src });
    expect(i.op === 'inspect' && i.result.size).toEqual({ width: 10, height: 10 });
    const o = svgJob({ op: 'optimize', text: src, precision: null });
    expect(o.op === 'optimize' && o.result.output).toBe('<svg width="10" height="10"><rect/></svg>');
    const s = svgJob({ op: 'size', text: src, width: 20, height: 20 });
    expect(s.op === 'size' && s.result).toContain('width="20"');
  });

  it('refuses text past the cap with a plain reason', () => {
    expect(() => svgJob({ op: 'inspect', text: 'x'.repeat(MAX_SVG_CHARS + 1) })).toThrow(/larger than/);
  });
});
