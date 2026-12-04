import { describe, expect, it } from 'vitest';
import { countAll, graphemeLength, mastodonLength, NETWORKS, networkById, threadsLength, xLength } from './networks';

describe('xLength', () => {
  it('counts Latin text one per character', () => {
    expect(xLength('hello')).toBe(5);
    expect(xLength('a'.repeat(280))).toBe(280);
  });

  it('counts every link as 23, however long', () => {
    expect(xLength('https://example.com/a/very/long/path/that/goes/on/and/on')).toBe(23);
    expect(xLength('www.example.com/page')).toBe(23);
    // The full stop after the link is the sentence's, not the link's.
    expect(xLength('Read this: https://example.com/x.')).toBe(11 + 23 + 1);
  });

  it('counts Chinese, Japanese and Korean characters as 2', () => {
    expect(xLength('日本')).toBe(4);
    expect(xLength('한국')).toBe(4);
  });

  it('counts each emoji as 2, joined sequences and flags included', () => {
    expect(xLength('😀')).toBe(2);
    expect(xLength('👨‍👩‍👧')).toBe(2);
    expect(xLength('🇵🇹')).toBe(2);
    expect(xLength('👍🏽')).toBe(2);
  });

  it('counts curly quotes, dashes and accents as 1, after joining accents', () => {
    expect(xLength('“hi”–')).toBe(5);
    expect(xLength('café')).toBe(4);
    expect(xLength('© 2026')).toBe(6);
  });
});

describe('the other counters', () => {
  it('Bluesky counts what you see', () => {
    expect(graphemeLength('👨‍👩‍👧 hi')).toBe(4);
  });

  it('Threads counts an emoji as its UTF-8 bytes', () => {
    expect(threadsLength('hi 😀')).toBe(3 + 4);
    expect(threadsLength('👍🏽')).toBe(8);
    expect(threadsLength('日本')).toBe(2);
  });

  it('Mastodon counts links as 23 and a remote mention as its user name', () => {
    expect(mastodonLength('see https://example.com/a/very/long/url')).toBe(4 + 23);
    expect(mastodonLength('@alice@example.social hi')).toBe(9);
  });
});

describe('countAll', () => {
  it('measures the text against every network at once', () => {
    const r = countAll('Hi 😀 https://example.com/a/long/link');
    expect(r.map((x) => x.id)).toEqual(NETWORKS.map((n) => n.id));
    const by = Object.fromEntries(r.map((x) => [x.id, x.used]));
    expect(by.x).toBe(3 + 2 + 1 + 23);
    expect(by.bluesky).toBe(36);
    expect(by.mastodon).toBe(3 + 1 + 1 + 23);
    expect(by.threads).toBe(3 + 4 + 1 + 31);
  });

  it('lists the limits in force', () => {
    expect(networkById('x').limit).toBe(280);
    expect(networkById('bluesky').limit).toBe(300);
    expect(networkById('youtube-title').limit).toBe(100);
  });
});
