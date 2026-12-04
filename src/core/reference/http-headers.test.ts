import { describe, it, expect } from 'vitest';
import { HTTP_HEADERS, HTTP_HEADER_DEFS } from './http-headers';
import { searchReference } from './search';

describe('the HTTP headers reference', () => {
  it('has about 60 headers, each once, with a use and an example', () => {
    expect(HTTP_HEADER_DEFS.length).toBeGreaterThanOrEqual(55);
    const names = HTTP_HEADER_DEFS.map((h) => h.name.toLowerCase());
    expect(new Set(names).size).toBe(names.length);
    for (const h of HTTP_HEADER_DEFS) {
      expect(h.text.length, h.name).toBeGreaterThan(20);
      expect(h.example.length, h.name).toBeGreaterThan(0);
      expect(h.name, h.name).toMatch(/^[A-Za-z0-9-]+$/);
    }
  });

  it('says which side sends each header', () => {
    const side = (n: string) => HTTP_HEADER_DEFS.find((h) => h.name === n)?.side;
    expect(side('User-Agent')).toBe('request');
    expect(side('Set-Cookie')).toBe('response');
    expect(side('Content-Type')).toBe('both');
    expect(side('Authorization')).toBe('request');
    expect(side('Location')).toBe('response');
  });

  it('marks the security headers', () => {
    const security = HTTP_HEADER_DEFS.filter((h) => h.security).map((h) => h.name);
    for (const n of [
      'Content-Security-Policy',
      'Strict-Transport-Security',
      'X-Content-Type-Options',
      'Referrer-Policy',
      'Permissions-Policy',
      'Cross-Origin-Opener-Policy',
      'Cross-Origin-Embedder-Policy',
      'Cross-Origin-Resource-Policy',
    ])
      expect(security).toContain(n);
    expect(security).not.toContain('Accept');
  });

  it('copies "Name: example", ready to paste into a request', () => {
    const hsts = HTTP_HEADERS.find((e) => e.code === 'Strict-Transport-Security')!;
    expect(hsts.copy).toMatch(/^Strict-Transport-Security: max-age=\d+/);
  });

  it('finds CORS headers by the word cors', () => {
    expect(searchReference(HTTP_HEADERS, 'cors').map((e) => e.code)).toContain('Access-Control-Allow-Origin');
  });
});

describe('grouping the headers', () => {
  it('keeps each group together, so each heading shows once', () => {
    const seen: string[] = [];
    for (const e of HTTP_HEADERS) if (seen[seen.length - 1] !== e.group) seen.push(e.group!);
    expect(seen).toEqual(['General headers', 'Request headers', 'Response headers', 'Security headers']);
  });
});
