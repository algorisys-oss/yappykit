import { describe, it, expect } from 'vitest';
import { kindOf, toolsForKind, FILE_KINDS } from './file-fit';
import { isTool } from '../i18n/routes';

/**
 * The START square reads only the first bytes of a dropped file (plus its name
 * and type) to say what it is, then lists the tools that take that kind.
 * Bytes win over the name: a photo renamed to .pdf is still a photo.
 */

const bytes = (...b: number[]) => new Uint8Array([...b, ...new Array(16).fill(0)]);
const ascii = (s: string) => new Uint8Array([...s].map((c) => c.charCodeAt(0)));
/** An ISO-BMFF header: size, 'ftyp', then the brand. */
const ftyp = (brand: string) => new Uint8Array([0, 0, 0, 24, ...ascii('ftyp'), ...ascii(brand), 0, 0, 0, 0]);

describe('kindOf', () => {
  it('recognises images by their signature', () => {
    expect(kindOf(bytes(0xff, 0xd8, 0xff, 0xe0), 'a', '')).toBe('image');
    expect(kindOf(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a), 'a', '')).toBe('image');
    expect(kindOf(new Uint8Array([...ascii('GIF89a'), 0, 0]), 'a', '')).toBe('image');
    expect(kindOf(new Uint8Array([...ascii('RIFF'), 0, 0, 0, 0, ...ascii('WEBP')]), 'a', '')).toBe('image');
    expect(kindOf(ftyp('heic'), 'IMG_0001.HEIC', '')).toBe('image');
    expect(kindOf(ftyp('avif'), 'a', '')).toBe('image');
  });

  it('believes the bytes over a misleading name', () => {
    expect(kindOf(bytes(0xff, 0xd8, 0xff, 0xe0), 'contract.pdf', 'application/pdf')).toBe('image');
    expect(kindOf(ascii('%PDF-1.7\n'), 'photo.jpg', 'image/jpeg')).toBe('pdf');
  });

  it('tells video from images inside the same ISO container', () => {
    expect(kindOf(ftyp('isom'), 'clip.mp4', '')).toBe('video');
    expect(kindOf(ftyp('qt  '), 'clip.mov', '')).toBe('video');
    expect(kindOf(bytes(0x1a, 0x45, 0xdf, 0xa3), 'clip.webm', '')).toBe('video');
  });

  it('reads a zip by its name, since an xlsx is a zip', () => {
    expect(kindOf(bytes(0x50, 0x4b, 0x03, 0x04), 'sales.xlsx', '')).toBe('spreadsheet');
    expect(kindOf(bytes(0x50, 0x4b, 0x03, 0x04), 'photos.zip', '')).toBe('other');
  });

  it('recognises fonts', () => {
    expect(kindOf(bytes(0x00, 0x01, 0x00, 0x00), 'a.ttf', '')).toBe('font');
    expect(kindOf(ascii('OTTO\0\0\0\0'), 'a', '')).toBe('font');
    expect(kindOf(ascii('wOF2\0\0\0\0'), 'a', '')).toBe('font');
  });

  it('falls back to the name for text formats, which have no signature', () => {
    expect(kindOf(ascii('a,b\n1,2\n'), 'sales.csv', 'text/csv')).toBe('spreadsheet');
    expect(kindOf(ascii('# Title\n'), 'README.md', '')).toBe('markdown');
    expect(kindOf(ascii('hello'), 'notes.txt', 'text/plain')).toBe('text');
    expect(kindOf(ascii('<svg xmlns'), 'logo.svg', 'image/svg+xml')).toBe('image');
  });

  it('says "other" rather than guessing', () => {
    expect(kindOf(bytes(0x7f, 0x45, 0x4c, 0x46), 'program', '')).toBe('other');
    expect(kindOf(new Uint8Array(), '', '')).toBe('other');
  });
});

describe('toolsForKind', () => {
  it('offers only tools that exist, most likely first', () => {
    for (const kind of FILE_KINDS) {
      const tools = toolsForKind(kind);
      expect(tools.length, kind).toBeGreaterThan(0);
      for (const t of tools) expect(isTool(t), `${kind} → ${t}`).toBe(true);
      expect(new Set(tools).size, kind).toBe(tools.length);
    }
    expect(toolsForKind('image')[0]).toBe('image-compress');
    expect(toolsForKind('pdf')).toContain('pdf-to-text');
    expect(toolsForKind('video')[0]).toBe('video-compress');
  });

  it('always offers a way to look inside a file it cannot place', () => {
    expect(toolsForKind('other')).toContain('file-inspect');
  });
});
