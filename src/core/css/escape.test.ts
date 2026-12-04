import { describe, it, expect } from 'vitest';
import { escapeHtml, safeCssValue } from './escape';

describe('escapeHtml', () => {
  it('escapes the five characters that can open markup or end an attribute', () => {
    expect(escapeHtml(`<img src=x onerror="a('b')">&`)).toBe(
      '&lt;img src=x onerror=&quot;a(&#39;b&#39;)&quot;&gt;&amp;',
    );
  });
});

describe('safeCssValue', () => {
  it('keeps an ordinary value', () => {
    expect(safeCssValue('#3d5afe')).toBe('#3d5afe');
    expect(safeCssValue('rgba(0, 0, 0, 0.5)')).toBe('rgba(0, 0, 0, 0.5)');
  });

  it('drops anything that could end the declaration or open a rule', () => {
    expect(safeCssValue('red; } body { display: none')).toBe('red');
    expect(safeCssValue('red</style><script>')).toBe('red');
  });

  it('refuses url() so a preview never fetches anything', () => {
    expect(safeCssValue('url(https://example.com/x.png)')).toBe('');
  });
});
