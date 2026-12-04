import { describe, expect, it } from 'vitest';
import { makeHashtags } from './hashtags';

const camel = { split: 'phrase', style: 'camel' } as const;

describe('makeHashtags', () => {
  it('turns each line or comma item into one CamelCase tag, each once', () => {
    const r = makeHashtags('summer sale, beach day\nsummer sale', camel);
    expect(r.tags).toEqual(['#SummerSale', '#BeachDay']);
    expect(r.repeats).toBe(1);
  });

  it('treats tags differing only in case as repeats', () => {
    expect(makeHashtags('Summer Sale\nsummersale', camel).tags).toEqual(['#SummerSale']);
  });

  it('drops apostrophes and punctuation, and an existing #', () => {
    expect(makeHashtags("#don't stop!, rock & roll", camel).tags).toEqual(['#DontStop', '#RockRoll']);
  });

  it('keeps inner capitals and letters from any script', () => {
    expect(makeHashtags('iPhone tips\ncafé crème\nNASA launch', camel).tags).toEqual(['#IPhoneTips', '#CaféCrème', '#NASALaunch']);
  });

  it('makes one tag per word when asked', () => {
    expect(makeHashtags('Travel food  travel\nsunset', { split: 'word', style: 'camel' }).tags).toEqual(['#Travel', '#Food', '#Sunset']);
  });

  it('writes lower case or keeps the typed case', () => {
    expect(makeHashtags('Summer Sale', { split: 'phrase', style: 'lower' }).tags).toEqual(['#summersale']);
    expect(makeHashtags('summer Sale', { split: 'phrase', style: 'keep' }).tags).toEqual(['#summerSale']);
  });

  it('skips items with no letter and says which', () => {
    const r = makeHashtags('2024\nbest of 2024\n!!!', camel);
    expect(r.tags).toEqual(['#BestOf2024']);
    expect(r.skipped).toEqual(['2024']);
  });

  it('throws past the input cap', () => {
    expect(() => makeHashtags('a'.repeat(500_001), camel)).toThrow(/up to 500,000/);
  });
});
