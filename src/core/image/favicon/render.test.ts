import { describe, it, expect } from 'vitest';
import { placement, halfSteps } from './render';

describe('placement', () => {
  it('fills the whole icon when the picture is square and the art spans it', () => {
    expect(placement(32, 1, 64, 64, 'pad')).toEqual({ sx: 0, sy: 0, sw: 64, sh: 64, dx: 0, dy: 0, dw: 32, dh: 32 });
  });

  it('centres a smaller art box, leaving equal margins', () => {
    // 60% of 100 px: a 60 px box starting 20 px in.
    expect(placement(100, 0.6, 64, 64, 'pad')).toEqual({ sx: 0, sy: 0, sw: 64, sh: 64, dx: 20, dy: 20, dw: 60, dh: 60 });
  });

  it('pads a wide picture inside the box, or crops its centre', () => {
    expect(placement(100, 1, 64, 48, 'pad')).toEqual({ sx: 0, sy: 0, sw: 64, sh: 48, dx: 0, dy: 12.5, dw: 100, dh: 75 });
    expect(placement(100, 1, 64, 48, 'crop')).toEqual({ sx: 8, sy: 0, sw: 48, sh: 48, dx: 0, dy: 0, dw: 100, dh: 100 });
  });
});

describe('halfSteps', () => {
  it('halves a large source until one more halving would pass twice the target', () => {
    expect(halfSteps(1024, 16)).toEqual([512, 256, 128, 64, 32]);
    expect(halfSteps(100, 64)).toEqual([]);
    expect(halfSteps(16, 512)).toEqual([]);
  });
});
