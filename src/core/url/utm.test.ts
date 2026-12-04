import { describe, it, expect } from 'vitest';
import { MAX_URL_CHARS, buildUtmUrl, readUtm } from './utm';

const fields = { source: 'newsletter', medium: 'email', campaign: 'spring_sale', term: '', content: '' };

describe('building a campaign URL', () => {
  it('adds the utm_ parameters in the order analytics tools list them', () => {
    const r = buildUtmUrl('https://example.com/shoes', fields);
    expect(r.url).toBe('https://example.com/shoes?utm_source=newsletter&utm_medium=email&utm_campaign=spring_sale');
    expect(r.warnings).toEqual([]);
  });

  it('keeps an existing query and fragment, adding before the #', () => {
    const r = buildUtmUrl('https://example.com/p?id=7#reviews', { ...fields, term: 'running shoes', content: 'header link' });
    expect(r.url).toBe(
      'https://example.com/p?id=7&utm_source=newsletter&utm_medium=email&utm_campaign=spring_sale&utm_term=running%20shoes&utm_content=header%20link#reviews',
    );
  });

  it('replaces utm_ tags the link already had instead of doubling them', () => {
    const r = buildUtmUrl('https://example.com/?utm_source=old&ref=a&utm_medium=old', fields);
    expect(r.url).toBe('https://example.com/?ref=a&utm_source=newsletter&utm_medium=email&utm_campaign=spring_sale');
  });

  it('puts https:// in front when no scheme was typed, and says so', () => {
    const r = buildUtmUrl('example.com', fields);
    expect(r.url).toBe('https://example.com/?utm_source=newsletter&utm_medium=email&utm_campaign=spring_sale');
    expect(r.assumedScheme).toBe(true);
  });

  it('trims values and leaves out empty ones', () => {
    const r = buildUtmUrl('https://example.com/', { ...fields, source: '  google ', content: '   ' });
    expect(r.url).toBe('https://example.com/?utm_source=google&utm_medium=email&utm_campaign=spring_sale');
  });

  it('warns about a missing source or medium, and about capitals', () => {
    const r = buildUtmUrl('https://example.com/', { ...fields, source: 'Facebook', medium: '' });
    expect(r.warnings).toEqual([
      'No medium. Google Analytics files visits without utm_medium under "(not set)".',
      'Facebook has capital letters. Analytics tools count "Facebook" and "facebook" as two different sources.',
    ]);
  });

  it('refuses an empty or broken base URL', () => {
    expect(() => buildUtmUrl('', fields)).toThrow(/Paste/);
    expect(() => buildUtmUrl('https://exa mple.com', fields)).toThrow(/not a valid URL/);
  });
});

describe('reading a campaign URL back', () => {
  it('lists each utm_ tag, decoded, and the link without them', () => {
    const r = readUtm('https://example.com/p?id=7&utm_source=newsletter&utm_medium=email&utm_campaign=spring%20sale+2026#top');
    expect(r.tags).toEqual([
      { key: 'utm_source', value: 'newsletter' },
      { key: 'utm_medium', value: 'email' },
      { key: 'utm_campaign', value: 'spring sale 2026' },
    ]);
    expect(r.clean).toBe('https://example.com/p?id=7#top');
  });

  it('drops the ? when only utm_ tags were there, and reads utm_id too', () => {
    const r = readUtm('https://example.com/?utm_id=abc123&UTM_Source=x');
    expect(r.tags).toEqual([
      { key: 'utm_id', value: 'abc123' },
      { key: 'UTM_Source', value: 'x' },
    ]);
    expect(r.clean).toBe('https://example.com/');
  });

  it('returns no tags for a link without any', () => {
    expect(readUtm('https://example.com/a?b=1').tags).toEqual([]);
  });
});

describe('the input cap', () => {
  it('refuses a link longer than the cap, in either direction, and says how long it may be', () => {
    const long = `https://example.com/?q=${'a'.repeat(MAX_URL_CHARS)}`;
    expect(() => buildUtmUrl(long, fields)).toThrow(/16,000 characters/);
    expect(() => readUtm(long)).toThrow(/16,000 characters/);
  });
});
