import { describe, it, expect } from 'vitest';
import { describeScan, fitWithin, siteOf } from './scan';

describe('fitWithin', () => {
  it('scales the long side down to the limit and never up', () => {
    expect(fitWithin(4000, 3000, 1200)).toEqual({ w: 1200, h: 900 });
    expect(fitWithin(3000, 4000, 1200)).toEqual({ w: 900, h: 1200 });
    expect(fitWithin(800, 600, 1200)).toEqual({ w: 800, h: 600 });
  });
});

describe('siteOf', () => {
  it('finds the registered name behind subdomains', () => {
    expect(siteOf('www.example.com')).toBe('example.com');
    expect(siteOf('login.bank.co.uk')).toBe('bank.co.uk');
    expect(siteOf('paypal.com.secure-login.io')).toBe('secure-login.io');
    expect(siteOf('localhost')).toBe('localhost');
  });
});

describe('describeScan', () => {
  it('shows a plain https link with its site and no warnings', () => {
    const s = describeScan('https://www.example.com/menu');
    expect(s.kind).toBe('link');
    if (s.kind !== 'link') return;
    expect(s.site).toBe('example.com');
    expect(s.openable).toBe(true);
    expect(s.warnings).toEqual([]);
  });

  it('warns about a known site name used as a subdomain', () => {
    const s = describeScan('https://paypal.com.secure-login.io/verify');
    expect(s.kind === 'link' && s.warnings.join(' ')).toMatch(/secure-login\.io/);
  });

  it('warns about letters from other alphabets', () => {
    // The first "а" is Cyrillic.
    const s = describeScan('https://аpple.com/');
    expect(s.kind === 'link' && s.host).toBe('xn--pple-43d.com');
    expect(s.kind === 'link' && s.warnings.join(' ')).toMatch(/other alphabets/);
  });

  it('warns about the part before @, raw IP addresses, plain http and shorteners', () => {
    const at = describeScan('https://www.google.com@evil.example/');
    expect(at.kind === 'link' && at.host).toBe('evil.example');
    expect(at.kind === 'link' && at.warnings.join(' ')).toMatch(/before the @/);
    expect(describeScan('http://192.168.1.10/admin').kind === 'link' && (describeScan('http://192.168.1.10/admin') as { warnings: string[] }).warnings.join(' ')).toMatch(/IP address/);
    expect((describeScan('http://example.com') as { warnings: string[] }).warnings.join(' ')).toMatch(/not encrypted/);
    expect((describeScan('https://bit.ly/3abc') as { warnings: string[] }).warnings.join(' ')).toMatch(/shortener/);
  });

  it('never makes a script or data link openable', () => {
    for (const t of ['javascript:alert(1)', 'data:text/html,<b>x</b>']) {
      const s = describeScan(t);
      expect(s.kind).toBe('other-link');
    }
  });

  it('recognises Wi-Fi, contacts, email, phone and plain text', () => {
    const wifi = describeScan('WIFI:T:WPA;S:Home;P:pw\\;1;;');
    expect(wifi.kind === 'wifi' && wifi.network.password).toBe('pw;1');
    expect(describeScan('BEGIN:VCARD\r\nVERSION:3.0\r\nFN:Ada\r\nEND:VCARD').kind).toBe('contact');
    expect(describeScan('mailto:a@b.co').kind).toBe('email');
    expect(describeScan('tel:+15550100').kind).toBe('phone');
    expect(describeScan('Table 12').kind).toBe('text');
  });

  it('treats a bare web address as a link', () => {
    const s = describeScan('www.example.com/x');
    expect(s.kind === 'link' && s.url).toBe('https://www.example.com/x');
  });
});
