import { describe, expect, it } from 'vitest';
import { renderSheets } from './contact-render';
import { sheetPages } from './contact';

describe('renderSheets', () => {
  it('paints each page with only its own pictures and encodes it', async () => {
    const drawn: string[][] = [];
    const sizes: string[] = [];
    const pages = sheetPages(5, { columns: 2, width: 216, gap: 8, ratio: 1, labels: false }, 220);
    const items = ['a', 'b', 'c', 'd', 'e'].map((image) => ({ image, width: 10, height: 10, name: `${image}.png` }));
    const result = await renderSheets({ pages, items, type: 'image/png', background: '#fff', ink: '#000' }, (w, h) => {
      const seen: string[] = [];
      drawn.push(seen);
      sizes.push(`${w}x${h}`);
      return {
        ctx: {
          fillStyle: '', font: '', textAlign: '', textBaseline: '', imageSmoothingEnabled: false, imageSmoothingQuality: '',
          fillRect: () => undefined, fillText: () => undefined, measureText: () => ({ width: 0 }),
          drawImage: (i: string) => seen.push(i),
        },
        toBlob: async (type) => new Blob([`${w}x${h}`], { type }),
      };
    });
    expect(pages.map((p) => p.count)).toEqual([4, 1]);
    expect(drawn).toEqual([['a', 'b', 'c', 'd'], ['e']]);
    expect(result.blobs).toHaveLength(2);
    expect(sizes).toEqual(['216x220', '216x220']);
    expect(result.blobs[0]!.type).toBe('image/png');
  });
});
