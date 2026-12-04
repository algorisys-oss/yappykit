// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { base32ToBytes, hotp, totp, parseOtpauth, secondsLeft, OtpError } from './totp';

const ascii = (s: string) => new TextEncoder().encode(s);

describe('HOTP (RFC 4226, appendix D)', () => {
  const want = ['755224', '287082', '359152', '969429', '338314', '254676', '287922', '162583', '399871', '520489'];
  it('gives the published code for counters 0 to 9', async () => {
    const key = ascii('12345678901234567890');
    for (let c = 0; c < want.length; c++) expect(await hotp(key, c)).toBe(want[c]);
  });
});

describe('TOTP (RFC 6238, appendix B)', () => {
  const keys = {
    'SHA-1': ascii('12345678901234567890'),
    'SHA-256': ascii('12345678901234567890123456789012'),
    'SHA-512': ascii('1234567890123456789012345678901234567890123456789012345678901234'),
  } as const;
  const table: [number, string, string, string][] = [
    [59, '94287082', '46119246', '90693936'],
    [1111111109, '07081804', '68084774', '25091201'],
    [1111111111, '14050471', '67062674', '99943326'],
    [1234567890, '89005924', '91819424', '93441116'],
    [2000000000, '69279037', '90698825', '38618901'],
    [20000000000, '65353130', '77737706', '47863826'],
  ];
  for (const [t, sha1, sha256, sha512] of table) {
    it(`matches every algorithm at T = ${t}`, async () => {
      const at = t * 1000;
      expect(await totp(keys['SHA-1'], { at, digits: 8, algorithm: 'SHA-1' })).toBe(sha1);
      expect(await totp(keys['SHA-256'], { at, digits: 8, algorithm: 'SHA-256' })).toBe(sha256);
      expect(await totp(keys['SHA-512'], { at, digits: 8, algorithm: 'SHA-512' })).toBe(sha512);
    });
  }

  it('defaults to 6 digits, 30 seconds and SHA-1, like authenticator apps', async () => {
    expect(await totp(keys['SHA-1'], { at: 59_000 })).toBe('287082');
  });
});

describe('secondsLeft', () => {
  it('counts down to the end of the current step', () => {
    expect(secondsLeft(59_000, 30)).toBe(1);
    expect(secondsLeft(60_000, 30)).toBe(30);
    expect(secondsLeft(60_001, 30)).toBe(30);
    expect(secondsLeft(89_999, 30)).toBe(1);
  });
});

describe('base32ToBytes', () => {
  it('decodes the RFC test secret as authenticator apps show it', () => {
    expect(base32ToBytes('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ')).toEqual(ascii('12345678901234567890'));
  });

  it('forgives lower case, spaces, dashes and missing padding', () => {
    expect(base32ToBytes('gezd gnbv-gy3t qojq gezd gnbv gy3t qojq')).toEqual(ascii('12345678901234567890'));
    expect(base32ToBytes('MZXQ')).toEqual(ascii('fo'));
  });

  it('names a character that cannot be in a secret', () => {
    expect(() => base32ToBytes('GEZD1NBV')).toThrow(OtpError);
    expect(() => base32ToBytes('GEZD1NBV')).toThrow(/"1"/);
  });
});

describe('parseOtpauth', () => {
  it('reads every setting from a Google Authenticator link', () => {
    const p = parseOtpauth(
      'otpauth://totp/ACME%20Co:jane@example.com?secret=GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ&issuer=ACME%20Co&algorithm=SHA256&digits=8&period=60',
    );
    expect(p).toEqual({
      type: 'totp',
      issuer: 'ACME Co',
      account: 'jane@example.com',
      secret: 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ',
      algorithm: 'SHA-256',
      digits: 8,
      period: 60,
    });
  });

  it('fills in the defaults the format leaves out', () => {
    const p = parseOtpauth('otpauth://totp/jane?secret=MZXQ');
    expect(p).toMatchObject({ issuer: '', account: 'jane', algorithm: 'SHA-1', digits: 6, period: 30 });
  });

  it('refuses a counter-based link, which this tool does not run', () => {
    expect(() => parseOtpauth('otpauth://hotp/jane?secret=MZXQ&counter=3')).toThrow(/counter/);
  });

  it('says what is missing rather than failing quietly', () => {
    expect(() => parseOtpauth('https://example.com')).toThrow(/otpauth:\/\//);
    expect(() => parseOtpauth('otpauth://totp/jane')).toThrow(/secret/);
    expect(() => parseOtpauth('otpauth://totp/jane?secret=MZXQ&digits=4')).toThrow(/digits/);
  });
});
