import { describe, expect, it } from 'vitest';
import { findEmbeddedVideo } from './motion-photo';

const ascii = (s: string) => new TextEncoder().encode(s);
const cat = (...parts: Uint8Array[]) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
};
const jpeg = (xmp = '') => cat(new Uint8Array([0xff, 0xd8]), ascii(xmp), new Uint8Array(2000).fill(7), new Uint8Array([0xff, 0xd9]));
const mp4 = (brand = 'mp42') => cat(new Uint8Array([0, 0, 0, 24]), ascii(`ftyp${brand}`), new Uint8Array(12), ascii('moov....'), new Uint8Array(500).fill(3));

describe('findEmbeddedVideo', () => {
  it('uses the XMP MicroVideoOffset, counted from the end of the file', () => {
    const video = mp4();
    const file = cat(jpeg(`<x GCamera:MicroVideoOffset="${video.length}"/>`), video);
    expect(findEmbeddedVideo(file)).toEqual({ start: file.length - video.length, end: file.length, via: 'xmp' });
  });

  it('uses the Container directory length for MotionPhoto items', () => {
    const video = mp4();
    const xmp = `<Container:Item Item:Mime="image/jpeg" Item:Semantic="Primary"/><Container:Item Item:Mime="video/mp4" Item:Semantic="MotionPhoto" Item:Length="${video.length}" Item:Padding="0"/>`;
    const file = cat(jpeg(xmp), video);
    expect(findEmbeddedVideo(file)?.start).toBe(file.length - video.length);
  });

  it('finds Samsung\'s MotionPhoto_Data marker', () => {
    const video = mp4();
    const file = cat(jpeg(), ascii('MotionPhoto_Data'), video);
    expect(findEmbeddedVideo(file)).toMatchObject({ start: file.length - video.length, via: 'samsung' });
  });

  it('falls back to an MP4 header after the picture, skipping a HEIC file\'s own ftyp', () => {
    const heic = cat(new Uint8Array([0, 0, 0, 24]), ascii('ftypheic'), new Uint8Array(3000).fill(1));
    const video = mp4('isom');
    const file = cat(heic, video);
    expect(findEmbeddedVideo(file)).toMatchObject({ start: heic.length, via: 'scan' });
  });

  it('distrusts an XMP offset that does not land on an MP4 header', () => {
    const video = mp4();
    const file = cat(jpeg(`<x GCamera:MicroVideoOffset="${video.length + 50}"/>`), video);
    expect(findEmbeddedVideo(file)).toMatchObject({ start: file.length - video.length, via: 'scan' });
  });

  it('is null for an ordinary photo', () => {
    expect(findEmbeddedVideo(jpeg())).toBeNull();
  });
});
