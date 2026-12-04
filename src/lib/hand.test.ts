import { describe, it, expect } from 'vitest';
import { parseKeys, pushRecent, RECENT_LIMIT } from './hand';

describe('parseKeys', () => {
  it('keeps real tools, once each, in order', () => {
    expect(parseKeys('["pdf-merge","image-compress","pdf-merge"]')).toEqual(['pdf-merge', 'image-compress']);
  });

  it('drops tools that no longer exist instead of showing broken cards', () => {
    expect(parseKeys('["pdf-merge","ocr","home",42]')).toEqual(['pdf-merge']);
  });

  it('survives storage that is empty, corrupt or the wrong shape', () => {
    expect(parseKeys(null)).toEqual([]);
    expect(parseKeys('{oops')).toEqual([]);
    expect(parseKeys('{"a":1}')).toEqual([]);
  });
});

describe('pushRecent', () => {
  it('puts the latest first and does not repeat it', () => {
    expect(pushRecent(['pdf-merge', 'image-compress'], 'image-compress')).toEqual([
      'image-compress',
      'pdf-merge',
    ]);
  });

  it('forgets the oldest past the limit', () => {
    const many = ['pdf-merge', 'pdf-split', 'pdf-compress', 'redact', 'image-crop', 'image-resize'] as const;
    const next = pushRecent(many, 'ruler');
    expect(next).toHaveLength(RECENT_LIMIT);
    expect(next[0]).toBe('ruler');
    expect(next).not.toContain('image-resize');
  });
});
