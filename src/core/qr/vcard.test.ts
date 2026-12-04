import { describe, it, expect } from 'vitest';
import { vcardPayload, escapeVcard } from './vcard';

describe('escapeVcard', () => {
  it('escapes backslash, comma, semicolon and line breaks', () => {
    expect(escapeVcard('a\\b,c;d\ne\r\nf')).toBe('a\\\\b\\,c\\;d\\ne\\nf');
  });
});

describe('vcardPayload', () => {
  it('writes a vCard 3.0 with CRLF line ends and only the filled fields', () => {
    const card = vcardPayload({ first: 'Ada', last: 'Lovelace', mobile: '+44 20 7946 0000', email: 'ada@example.com' });
    expect(card).toBe(
      [
        'BEGIN:VCARD',
        'VERSION:3.0',
        'N:Lovelace;Ada;;;',
        'FN:Ada Lovelace',
        'TEL;TYPE=CELL:+44 20 7946 0000',
        'EMAIL;TYPE=INTERNET:ada@example.com',
        'END:VCARD',
      ].join('\r\n'),
    );
  });

  it('escapes values and fills the address in its fixed order', () => {
    const card = vcardPayload({
      first: 'Jo',
      last: 'Smith, Jr.',
      org: 'Acme; Ltd',
      title: 'Buyer',
      work: '555-0100',
      url: 'https://acme.example',
      street: '1 High St',
      city: 'Leeds',
      region: '',
      postcode: 'LS1 1AA',
      country: 'UK',
      note: 'Line one\nLine two',
    });
    expect(card).toContain('N:Smith\\, Jr.;Jo;;;');
    expect(card).toContain('FN:Jo Smith\\, Jr.');
    expect(card).toContain('ORG:Acme\\; Ltd');
    expect(card).toContain('TITLE:Buyer');
    expect(card).toContain('TEL;TYPE=WORK,VOICE:555-0100');
    expect(card).toContain('URL:https://acme.example');
    expect(card).toContain('ADR;TYPE=WORK:;;1 High St;Leeds;;LS1 1AA;UK');
    expect(card).toContain('NOTE:Line one\\nLine two');
  });

  it('uses the organisation as the display name when there is no person', () => {
    const card = vcardPayload({ org: 'Acme' });
    expect(card).toContain('N:;;;;');
    expect(card).toContain('FN:Acme');
  });

  it('needs a name or an organisation', () => {
    expect(() => vcardPayload({ email: 'a@b.c' })).toThrow(/name/);
  });
});
