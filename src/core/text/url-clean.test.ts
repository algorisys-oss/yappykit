import { describe, it, expect } from 'vitest';
import { cleanUrl, cleanUrlsInText } from './url-clean';

describe('cleanUrl', () => {
  it('removes utm_ and click-id parameters and keeps the rest in order', () => {
    expect(
      cleanUrl('https://shop.example/item?id=42&utm_source=news&utm_medium=email&color=red&fbclid=IwAR0abc#reviews'),
    ).toEqual({ url: 'https://shop.example/item?id=42&color=red#reviews', removed: ['utm_source', 'utm_medium', 'fbclid'] });
  });

  it('drops the ? when nothing is left, and leaves a clean URL exactly as it was', () => {
    expect(cleanUrl('https://example.com/a?gclid=x&msclkid=y').url).toBe('https://example.com/a');
    expect(cleanUrl('https://Example.com/a%20b?q=1+2')).toEqual({ url: 'https://Example.com/a%20b?q=1+2', removed: [] });
  });

  it('matches parameter names whatever their case', () => {
    expect(cleanUrl('https://x.test/?UTM_Campaign=a&b=1').url).toBe('https://x.test/?b=1');
  });

  it('removes share ids only on the sites that use them, since "si" can mean anything elsewhere', () => {
    expect(cleanUrl('https://youtu.be/dQw4w9WgXcQ?si=abc123&t=42').url).toBe('https://youtu.be/dQw4w9WgXcQ?t=42');
    expect(cleanUrl('https://open.spotify.com/track/1?si=abc').url).toBe('https://open.spotify.com/track/1');
    expect(cleanUrl('https://www.instagram.com/p/xyz/?igsh=abc').url).toBe('https://www.instagram.com/p/xyz/');
    expect(cleanUrl('https://example.com/search?si=1').url).toBe('https://example.com/search?si=1');
  });

  it('leaves the parameters of a fragment-routed app alone', () => {
    expect(cleanUrl('https://app.test/#/page?utm_source=x').url).toBe('https://app.test/#/page?utm_source=x');
  });
});

describe('cleanUrlsInText', () => {
  it('cleans every link in a message and leaves the words around them', () => {
    const text = 'See https://a.test/x?utm_source=tw&id=1. And (https://b.test/?fbclid=z) too.';
    expect(cleanUrlsInText(text)).toEqual({
      text: 'See https://a.test/x?id=1. And (https://b.test/) too.',
      links: 2,
      removed: 2,
    });
  });

  it('counts nothing when there is nothing to remove', () => {
    expect(cleanUrlsInText('no links here')).toEqual({ text: 'no links here', links: 0, removed: 0 });
  });
});
