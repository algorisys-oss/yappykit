import { describe, it, expect } from 'vitest';
import { rasterOf } from './raster';
import { EFFECTS, applyEffect } from './registry';
import { LOOKS } from './gallery';

describe('the Image Effects gallery', () => {
  it('offers every effect in the registry at least once', () => {
    const offered = new Set(LOOKS.map((l) => l.value.effect));
    const missing = Object.keys(EFFECTS).filter((id) => id !== 'look' && !offered.has(id));
    // A new effect in EFFECTS needs a named look in ./gallery.ts too.
    expect(missing).toEqual([]);
  });

  it('names each look once', () => {
    const labels = LOOKS.map((l) => l.label);
    expect(new Set(labels).size).toBe(labels.length);
  });

  it('runs every look through the look effect', () => {
    const r = rasterOf(6, 4, Array.from({ length: 24 }, (_, i) => [i * 10, 120, 255 - i * 10, 255]).flat());
    for (const l of LOOKS) expect(applyEffect('look', r, l.value).data.length, l.label).toBe(r.data.length);
  });
});
