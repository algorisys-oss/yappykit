import { describe, expect, it } from 'vitest';
import { MAX_THREAD_CHARS, splitThread } from './thread';
import { xLength } from './networks';

const len = (s: string) => s.length;
const strip = (p: string) => p.replace(/^\d+\/\d+ | \d+\/\d+$/g, '');

describe('splitThread', () => {
  it('returns text that already fits as one post, unnumbered', () => {
    expect(splitThread('  Short post.  ', { limit: 280, count: len, numbering: 'end' })).toEqual(['Short post.']);
  });

  it('breaks between sentences and counts the number in the limit', () => {
    const text = 'One two three. Four five six. Seven eight nine.';
    expect(splitThread(text, { limit: 34, count: len, numbering: 'end' })).toEqual(['One two three. Four five six. 1/2', 'Seven eight nine. 2/2']);
    // One character less and the number no longer fits beside two sentences.
    expect(splitThread(text, { limit: 32, count: len, numbering: 'end' })).toEqual(['One two three. 1/3', 'Four five six. 2/3', 'Seven eight nine. 3/3']);
  });

  it('puts the number first, or leaves it out, when asked', () => {
    const text = 'One two three. Four five six. Seven eight nine.';
    expect(splitThread(text, { limit: 34, count: len, numbering: 'start' })[1]).toBe('2/2 Seven eight nine.');
    expect(splitThread(text, { limit: 30, count: len, numbering: 'none' })).toEqual(['One two three. Four five six.', 'Seven eight nine.']);
  });

  it('does not break after a title such as Dr.', () => {
    const posts = splitThread('Dr. Patel met the team today. It went well.', { limit: 40, count: len, numbering: 'end' });
    expect(posts[0]).toBe('Dr. Patel met the team today. 1/2');
  });

  it('breaks an over-long sentence between words, keeping every word whole', () => {
    const words = Array.from({ length: 60 }, (_, i) => `word${i}`);
    const posts = splitThread(words.join(' '), { limit: 50, count: len, numbering: 'end' });
    for (const p of posts) expect(p.length).toBeLessThanOrEqual(50);
    expect(posts.map(strip).join(' ').split(' ')).toEqual(words);
  });

  it('makes room for two-digit numbers when the thread passes nine posts', () => {
    const text = Array.from({ length: 30 }, (_, i) => `Sentence number ${i}.`).join(' ');
    const posts = splitThread(text, { limit: 45, count: len, numbering: 'end' });
    expect(posts.length).toBeGreaterThan(9);
    expect(posts.at(-1)).toMatch(new RegExp(` ${posts.length}/${posts.length}$`));
    for (const p of posts) expect(p.length).toBeLessThanOrEqual(45);
    expect(posts.map(strip).join(' ')).toBe(text);
  });

  it('keeps paragraph breaks inside a post', () => {
    const posts = splitThread('First para.\n\nSecond para.\n\nThird para here.', { limit: 32, count: len, numbering: 'end' });
    expect(posts).toEqual(['First para.\n\nSecond para. 1/2', 'Third para here. 2/2']);
  });

  it('keeps emoji and symbols that follow a sentence', () => {
    const posts = splitThread('Launch day. 🎉🎉 Thanks all. ---', { limit: 20, count: len, numbering: 'none' });
    expect(posts.join(' ')).toBe('Launch day. 🎉🎉 Thanks all. ---');
  });

  it('cuts a single word longer than a post', () => {
    const posts = splitThread('x'.repeat(50), { limit: 24, count: len, numbering: 'end' });
    for (const p of posts) expect(p.length).toBeLessThanOrEqual(24);
    expect(posts.map(strip).join('')).toBe('x'.repeat(50));
  });

  it('uses the network counter, so a long link costs 23 on X', () => {
    const link = `https://example.com/${'a'.repeat(200)}`;
    const posts = splitThread(`Read this. ${link} Then reply.`, { limit: 280, count: xLength, numbering: 'end' });
    expect(posts).toEqual([`Read this. ${link} Then reply.`]);
  });

  it('refuses a limit too small to hold a number, and text past the cap', () => {
    expect(() => splitThread('a b', { limit: 10, count: len, numbering: 'end' })).toThrow(/at least 20/);
    expect(() => splitThread('a'.repeat(MAX_THREAD_CHARS + 1), { limit: 280, count: len, numbering: 'end' })).toThrow(/up to 100,000/);
  });
});
