import { describe, it, expect } from 'vitest';
import { NOISE_KINDS, checkTile, noiseCss, noiseName, noiseSvg, type NoiseSpec } from './noise';

const spec: NoiseSpec = { kind: 'fine', strength: 50, color: '#000000', background: '', size: 200, tileable: true };

describe('noiseSvg', () => {
  it('is a tile of the asked size with fractal noise over the whole tile', () => {
    const svg = noiseSvg(spec);
    expect(svg).toContain('width="200" height="200" viewBox="0 0 200 200"');
    expect(svg).toContain('<filter id="n" x="0" y="0" width="100%" height="100%">');
    expect(svg).toContain('type="fractalNoise"');
    expect(svg).toContain('<rect width="100%" height="100%" filter="url(#n)"/>');
  });

  it('stitches the edges only when it should tile', () => {
    expect(noiseSvg(spec)).toContain('stitchTiles="stitch"');
    expect(noiseSvg({ ...spec, tileable: false })).not.toContain('stitchTiles');
  });

  it('uses each kind’s own frequency and octaves', () => {
    for (const k of NOISE_KINDS) {
      const svg = noiseSvg({ ...spec, kind: k.value });
      expect(svg).toContain(`baseFrequency="${k.frequency}" numOctaves="${k.octaves}"`);
    }
    expect(new Set(NOISE_KINDS.map((k) => k.frequency)).size).toBe(NOISE_KINDS.length);
  });

  it('paints the grain in the chosen colour, its opacity scaled by the strength', () => {
    expect(noiseSvg({ ...spec, color: '#ff8000', strength: 50 })).toContain('values="0 0 0 0 1 0 0 0 0 0.502 0 0 0 0 0 2 0 0 0 -0.75"');
    expect(noiseSvg({ ...spec, strength: 100 })).toContain('0 0 0 0 0 4 0 0 0 -1.5"');
    expect(noiseSvg({ ...spec, strength: 0 })).toContain('0 0 0 0 0 0 0 0 0 0"');
  });

  it('clamps the strength and reads a colour it cannot parse as black', () => {
    expect(noiseSvg({ ...spec, strength: 250 })).toBe(noiseSvg({ ...spec, strength: 100 }));
    expect(noiseSvg({ ...spec, color: 'tomato' })).toBe(noiseSvg(spec));
  });

  it('lays the grain over a background colour when there is one', () => {
    expect(noiseSvg({ ...spec, background: '#f5f0e6' })).toContain('<rect width="100%" height="100%" fill="#f5f0e6"/><rect width="100%" height="100%" filter');
    expect(noiseSvg({ ...spec, background: '"/><x' })).not.toContain('"/><x');
  });
});

describe('noiseCss', () => {
  it('is a background image of the tile at its own size', () => {
    const css = noiseCss(spec);
    expect(css.startsWith('background-image: url("data:image/svg+xml,%3Csvg')).toBe(true);
    expect(css).toContain('background-size: 200px 200px;');
    expect(css).toContain('background-repeat: repeat;');
  });
});

describe('limits and names', () => {
  it('allows tiles of 16 to 1024 pixels', () => {
    expect(checkTile(16)).toBeNull();
    expect(checkTile(1024)).toBeNull();
    expect(checkTile(8)).toMatch(/16/);
    expect(checkTile(2000)).toMatch(/1,024/);
    expect(checkTile(20.5)).toMatch(/whole/);
  });

  it('names the PNG after the kind and size', () => {
    expect(noiseName(spec)).toBe('noise-fine-200.png');
  });
});
