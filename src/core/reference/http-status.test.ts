import { describe, it, expect } from 'vitest';
import { HTTP_STATUSES } from './http-status';
import { searchReference } from './search';

describe('the HTTP status table', () => {
  it('lists each code once, as a three-digit number', () => {
    const codes = HTTP_STATUSES.map((e) => e.code);
    expect(new Set(codes).size).toBe(codes.length);
    for (const c of codes) expect(c).toMatch(/^[1-5]\d\d$/);
  });

  it('uses the RFC 9110 reason phrases', () => {
    const phrase = (code: string) => HTTP_STATUSES.find((e) => e.code === code)?.title;
    expect(phrase('200')).toBe('OK');
    expect(phrase('201')).toBe('Created');
    expect(phrase('204')).toBe('No Content');
    expect(phrase('301')).toBe('Moved Permanently');
    expect(phrase('302')).toBe('Found');
    expect(phrase('304')).toBe('Not Modified');
    expect(phrase('307')).toBe('Temporary Redirect');
    expect(phrase('308')).toBe('Permanent Redirect');
    expect(phrase('400')).toBe('Bad Request');
    expect(phrase('401')).toBe('Unauthorized');
    expect(phrase('403')).toBe('Forbidden');
    expect(phrase('404')).toBe('Not Found');
    expect(phrase('405')).toBe('Method Not Allowed');
    expect(phrase('409')).toBe('Conflict');
    expect(phrase('410')).toBe('Gone');
    expect(phrase('413')).toBe('Content Too Large');
    expect(phrase('418')).toBe("I'm a teapot");
    expect(phrase('422')).toBe('Unprocessable Content');
    expect(phrase('429')).toBe('Too Many Requests');
    expect(phrase('500')).toBe('Internal Server Error');
    expect(phrase('502')).toBe('Bad Gateway');
    expect(phrase('503')).toBe('Service Unavailable');
    expect(phrase('504')).toBe('Gateway Timeout');
  });

  it('files each code under its class, in order', () => {
    for (const e of HTTP_STATUSES) expect(e.group?.startsWith(`${e.code[0]}xx`), e.code).toBe(true);
    const codes = HTTP_STATUSES.map((e) => Number(e.code));
    expect(codes).toEqual([...codes].sort((a, b) => a - b));
  });

  it('explains every code', () => {
    for (const e of HTTP_STATUSES) expect(e.text?.length ?? 0, e.code).toBeGreaterThan(20);
  });

  it('finds 429 when you search for rate limit', () => {
    expect(searchReference(HTTP_STATUSES, 'rate limit').map((e) => e.code)).toContain('429');
  });
});
