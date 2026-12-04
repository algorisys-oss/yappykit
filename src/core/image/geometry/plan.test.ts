import { describe, expect, it } from 'vitest';
import { applyMatrix, checkOutput, checkSource, extFor, geometryName, outputType, MAX_SIDE } from './plan';

describe('outputType', () => {
  it('keeps a format that can hold the result', () => {
    expect(outputType('image/jpeg')).toBe('image/jpeg');
    expect(outputType('image/png')).toBe('image/png');
    expect(outputType('image/webp', true)).toBe('image/webp');
  });
  it('turns JPEG into PNG when the result needs transparency', () => {
    expect(outputType('image/jpeg', true)).toBe('image/png');
  });
  it('writes photos from formats a canvas cannot encode as JPEG, and the rest as PNG', () => {
    expect(outputType('image/heic')).toBe('image/jpeg');
    expect(outputType('image/heic', true)).toBe('image/png');
    expect(outputType('image/gif')).toBe('image/png');
    expect(outputType('')).toBe('image/png');
  });
});

describe('extFor and geometryName', () => {
  it('names the extension from the encoded type', () => {
    expect(extFor('image/jpeg')).toBe('jpg');
    expect(extFor('image/webp')).toBe('webp');
    expect(extFor('image/png')).toBe('png');
  });
  it('appends the tool to the stem', () => {
    expect(geometryName('holiday.photo.HEIC', 'rotated', 'jpg')).toBe('holiday.photo-rotated.jpg');
    expect(geometryName('pasted', 'flipped', 'png')).toBe('pasted-flipped.png');
    expect(geometryName('', 'framed', 'png')).toBe('image-framed.png');
  });
});

describe('size checks', () => {
  it('accepts a source up to the cap and explains one past it', () => {
    expect(checkSource(MAX_SIDE, 10)).toBeNull();
    expect(checkSource(MAX_SIDE + 1, 10)).toMatch(/8001 × 10/);
  });
  it('refuses an output a browser cannot draw', () => {
    expect(checkOutput(16_000, 4_000)).toBeNull();
    expect(checkOutput(20_000, 10)).toMatch(/20000 × 10/);
    expect(checkOutput(10_000, 10_000)).toMatch(/10000 × 10000/);
  });
});

describe('applyMatrix', () => {
  it('maps a point the way canvas setTransform does', () => {
    expect(applyMatrix([0, 1, -1, 0, 5, 7], 2, 3)).toEqual({ x: 2, y: 9 });
  });
});
