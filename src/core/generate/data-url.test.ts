import { describe, it, expect } from 'vitest';
import { sniffImageType, toDataUrl, dataUrlSnippets, encodedSize } from './data-url';

const PNG_1x1 = Uint8Array.from(
  atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='),
  (c) => c.charCodeAt(0),
);

describe('sniffImageType', () => {
  it('reads the type from the first bytes, not the file name', () => {
    expect(sniffImageType(PNG_1x1)).toBe('image/png');
    expect(sniffImageType(Uint8Array.of(0xff, 0xd8, 0xff, 0xe0))).toBe('image/jpeg');
    expect(sniffImageType(new TextEncoder().encode('GIF89a...'))).toBe('image/gif');
    expect(sniffImageType(new TextEncoder().encode('RIFF\0\0\0\0WEBPVP8 '))).toBe('image/webp');
    expect(sniffImageType(new TextEncoder().encode('<?xml version="1.0"?><svg xmlns="http://www.w3.org/2000/svg"/>'))).toBe('image/svg+xml');
    expect(sniffImageType(Uint8Array.of(0, 0, 1, 0, 1, 0))).toBe('image/x-icon');
    expect(sniffImageType(Uint8Array.of(0, 0, 0, 0x1c, 0x66, 0x74, 0x79, 0x70, 0x61, 0x76, 0x69, 0x66))).toBe('image/avif');
  });

  it('returns null for something that is not an image', () => {
    expect(sniffImageType(new TextEncoder().encode('%PDF-1.7'))).toBeNull();
  });
});

describe('toDataUrl', () => {
  it('writes the type and the Base64 of the bytes', () => {
    expect(toDataUrl(PNG_1x1, 'image/png')).toBe(
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    );
  });
});

describe('dataUrlSnippets', () => {
  it('wraps the data URL for HTML, CSS and Markdown, escaping the alt text', () => {
    const s = dataUrlSnippets('data:image/png;base64,AAAA', 'a "logo" <b>.png');
    expect(s.html).toBe('<img src="data:image/png;base64,AAAA" alt="a &quot;logo&quot; &lt;b&gt;" />');
    expect(s.css).toBe('background-image: url("data:image/png;base64,AAAA");');
    expect(s.markdown).toBe('![a "logo" <b>](data:image/png;base64,AAAA)');
    expect(s.base64).toBe('AAAA');
  });
});

describe('encodedSize', () => {
  it('is four characters for every three bytes, rounded up', () => {
    expect(encodedSize(0)).toBe(0);
    expect(encodedSize(1)).toBe(4);
    expect(encodedSize(3)).toBe(4);
    expect(encodedSize(30_000)).toBe(40_000);
  });
});
