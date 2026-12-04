import { describe, expect, it } from 'vitest';
import { BLANK_FILLER, formatCaption } from './caption';

const B = BLANK_FILLER.invisible;

describe('formatCaption', () => {
  it('trims each line, collapses runs of blank lines and fills the gaps', () => {
    const r = formatCaption('  \nFirst line.   \n\n\n\nSecond line.\n\n', { filler: 'invisible', hashtagsToEnd: false });
    expect(r.text).toBe(`First line.\n${B}\nSecond line.`);
    expect(r.blankLines).toBe(1);
  });

  it('uses a dot or a plain blank line when asked', () => {
    expect(formatCaption('a\n\nb', { filler: 'dot', hashtagsToEnd: false }).text).toBe('a\n.\nb');
    expect(formatCaption('a\n\nb', { filler: 'none', hashtagsToEnd: false }).text).toBe('a\n\nb');
  });

  it('moves hashtag-only lines and trailing hashtags to one block at the end', () => {
    const r = formatCaption('Morning swim #sea #swim\n#travel #sea\n\nI love #coffee after.', { filler: 'invisible', hashtagsToEnd: true });
    expect(r.text).toBe(`Morning swim\n${B}\nI love #coffee after.\n${B}\n#sea #swim #travel`);
    expect(r.moved).toBe(3);
    expect(r.blankLines).toBe(2);
  });

  it('drops a moved tag that is already in the text', () => {
    const r = formatCaption('Best #coffee in town\nMore words #Coffee #beans', { filler: 'none', hashtagsToEnd: true });
    expect(r.text).toBe('Best #coffee in town\nMore words\n\n#beans');
    expect(r.moved).toBe(1);
  });

  it('leaves a caption that is only hashtags as one block', () => {
    expect(formatCaption('#a #b\n#c', { filler: 'none', hashtagsToEnd: true }).text).toBe('#a #b #c');
  });

  it('treats an earlier filler line as blank, so running it twice changes nothing', () => {
    const once = formatCaption('a\n\n\nb #x', { filler: 'invisible', hashtagsToEnd: true }).text;
    expect(formatCaption(once, { filler: 'invisible', hashtagsToEnd: true }).text).toBe(once);
    expect(formatCaption('a\n.\nb', { filler: 'none', hashtagsToEnd: false }).text).toBe('a\n\nb');
  });

  it('throws past the input cap', () => {
    expect(() => formatCaption('a'.repeat(500_001), { filler: 'none', hashtagsToEnd: false })).toThrow(/up to 500,000/);
  });
});
