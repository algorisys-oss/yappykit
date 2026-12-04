import { describe, it, expect } from 'vitest';
import { redactText, parseWords, luhnValid, ibanValid, MAX_REDACT_CHARS, ALL_KINDS } from './redact-text';

const SAMPLE =
  'Hi, I am Jane Roe. Mail jane.roe@example.com or call +44 20 7946 0958.\n' +
  'Card 4111 1111 1111 1111, IBAN GB82 WEST 1234 5698 7654 32, server 192.168.1.20.';

describe('redactText', () => {
  it('masks every kind with a label and lists what it removed, in order', () => {
    const r = redactText(SAMPLE, { kinds: ALL_KINDS, words: ['Jane Roe'], mask: 'label' });
    expect(r.text).toBe(
      'Hi, I am [REDACTED]. Mail [EMAIL] or call [PHONE].\n' + 'Card [CARD], IBAN [IBAN], server [IP].',
    );
    expect(r.found.map((f) => [f.kind, f.value])).toEqual([
      ['custom', 'Jane Roe'],
      ['email', 'jane.roe@example.com'],
      ['phone', '+44 20 7946 0958'],
      ['card', '4111 1111 1111 1111'],
      ['iban', 'GB82 WEST 1234 5698 7654 32'],
      ['ip', '192.168.1.20'],
    ]);
    expect(r.total).toBe(6);
  });

  it('keeps the length with block and star masks', () => {
    expect(redactText('x a@b.co y', { kinds: ['email'], words: [], mask: 'block' }).text).toBe('x ██████ y');
    expect(redactText('x a@b.co y', { kinds: ['email'], words: [], mask: 'stars' }).text).toBe('x ****** y');
  });

  it('only touches the kinds asked for', () => {
    const r = redactText(SAMPLE, { kinds: ['ip'], words: [], mask: 'label' });
    expect(r.text).toContain('jane.roe@example.com');
    expect(r.text).toContain('[IP]');
    expect(r.total).toBe(1);
  });

  it('counts repeats once per value', () => {
    const r = redactText('a@b.co and A@B.co and a@b.co', { kinds: ['email'], words: [], mask: 'label' });
    expect(r.found).toEqual([
      { kind: 'email', value: 'a@b.co', count: 2 },
      { kind: 'email', value: 'A@B.co', count: 1 },
    ]);
    expect(r.total).toBe(3);
  });

  it('leaves a 16-digit number that fails the Luhn check, and does not call it a phone', () => {
    const r = redactText('Order 4111 1111 1111 1112 shipped', { kinds: ['card'], words: [], mask: 'label' });
    expect(r.total).toBe(0);
  });

  it('does not mask the front of a longer digit run as a phone', () => {
    const r = redactText('Order 4111 1111 1111 1112 shipped', { kinds: ALL_KINDS, words: [], mask: 'label' });
    expect(r.text).toBe('Order 4111 1111 1111 1112 shipped');
  });

  it('does not let a phone pattern swallow an IP address or a card', () => {
    const r = redactText('host 10.0.0.1 and 5500 0000 0000 0004', { kinds: ['phone', 'ip', 'card'], words: [], mask: 'label' });
    expect(r.text).toBe('host [IP] and [CARD]');
  });

  it('finds IPv6 addresses but not clock times', () => {
    const r = redactText('from 2001:db8::8a2e:370:7334 at 10:30:45.', { kinds: ['ip'], words: [], mask: 'label' });
    expect(r.text).toBe('from [IP] at 10:30:45.');
  });

  it('does not take the full stop after an IPv4 address, and rejects octets over 255', () => {
    expect(redactText('Use 10.1.2.3. Not 300.1.2.3', { kinds: ['ip'], words: [], mask: 'label' }).text).toBe(
      'Use [IP]. Not 300.1.2.3',
    );
  });

  it('matches custom words whole and ignoring case', () => {
    const r = redactText('Acme, ACME and Acmeville', { kinds: [], words: ['acme'], mask: 'label' });
    expect(r.text).toBe('[REDACTED], [REDACTED] and Acmeville');
  });

  it('refuses input past the cap with a reason', () => {
    expect(() => redactText('a'.repeat(MAX_REDACT_CHARS + 1), { kinds: ALL_KINDS, words: [], mask: 'label' })).toThrow(/MB/);
  });
});

describe('parseWords', () => {
  it('splits on commas and new lines and drops blanks and repeats', () => {
    expect(parseWords('Jane Roe, Acme\n\nacme ,  Project X')).toEqual(['Jane Roe', 'Acme', 'Project X']);
  });
});

describe('checks', () => {
  it('validates card numbers with Luhn', () => {
    expect(luhnValid('4111111111111111')).toBe(true);
    expect(luhnValid('4111111111111112')).toBe(false);
  });
  it('validates IBANs with mod 97', () => {
    expect(ibanValid('GB82WEST12345698765432')).toBe(true);
    expect(ibanValid('GB83WEST12345698765432')).toBe(false);
    expect(ibanValid('DE89370400440532013000')).toBe(true);
  });
});
