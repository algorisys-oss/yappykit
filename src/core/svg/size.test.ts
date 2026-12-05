import { describe, it, expect } from 'vitest';
import { parseLength, intrinsicSize, outputSize, sizedSvg, MAX_SIDE } from './size';
import { parseXml, getAttr } from './xml';

describe('parseLength', () => {
  it('reads plain numbers and absolute units as CSS pixels', () => {
    expect(parseLength('24')).toBe(24);
    expect(parseLength(' 24.5px ')).toBe(24.5);
    expect(parseLength('1in')).toBe(96);
    expect(parseLength('72pt')).toBe(96);
    expect(parseLength('25.4mm')).toBeCloseTo(96);
  });

  it('gives null for relative or missing lengths', () => {
    expect(parseLength('100%')).toBeNull();
    expect(parseLength('2em')).toBeNull();
    expect(parseLength(undefined)).toBeNull();
    expect(parseLength('0')).toBeNull();
  });
});

describe('intrinsicSize', () => {
  it('uses width and height when both are given', () => {
    expect(intrinsicSize({ width: '48', height: '24', viewBox: '0 0 10 10' })).toEqual({ width: 48, height: 24 });
  });

  it('takes the missing side from the viewBox proportions', () => {
    expect(intrinsicSize({ width: '100', viewBox: '0 0 50 25' })).toEqual({ width: 100, height: 50 });
    expect(intrinsicSize({ height: '10', viewBox: '0 0 50 25' })).toEqual({ width: 20, height: 10 });
  });

  it('falls back to the viewBox, then to nothing', () => {
    expect(intrinsicSize({ viewBox: '0,0,640,480' })).toEqual({ width: 640, height: 480 });
    expect(intrinsicSize({ width: '100%' })).toBeNull();
  });
});

describe('outputSize', () => {
  const base = { width: 24, height: 16 };
  it('scales, and solves the height for an exact width', () => {
    expect(outputSize(base, { kind: 'scale', scale: 4 })).toEqual({ width: 96, height: 64, capped: false });
    expect(outputSize(base, { kind: 'width', width: 300 })).toEqual({ width: 300, height: 200, capped: false });
  });

  it('never goes below one pixel and caps the longest side', () => {
    expect(outputSize({ width: 1, height: 100 }, { kind: 'width', width: 1 }).width).toBe(1);
    const big = outputSize(base, { kind: 'width', width: 100000 });
    expect(big.width).toBe(MAX_SIDE);
    expect(big.capped).toBe(true);
  });
});

describe('sizedSvg', () => {
  it('sets the root size and keeps an existing viewBox', () => {
    const out = parseXml(sizedSvg('<svg viewBox="0 0 10 10" width="10" height="10"/>', 200, 200)).root;
    expect(getAttr(out, 'width')).toBe('200');
    expect(getAttr(out, 'height')).toBe('200');
    expect(getAttr(out, 'viewBox')).toBe('0 0 10 10');
  });

  it('adds a viewBox from the original size so the drawing scales instead of clipping', () => {
    const out = parseXml(sizedSvg('<svg width="10" height="5"><rect/></svg>', 40, 20)).root;
    expect(getAttr(out, 'viewBox')).toBe('0 0 10 5');
  });
});
