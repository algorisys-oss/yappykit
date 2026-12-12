import { describe, expect, it } from 'vitest';
import { bcryptJob, parseBcrypt, passwordBytes, BCRYPT_MAX_BYTES } from './bcrypt';

describe('parseBcrypt', () => {
  it('reads the version, cost and salt of a hash', () => {
    expect(parseBcrypt('$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy')).toEqual({ version: '2b', cost: 10, salt: 'N9qo8uLOickgx2ZMRZoMye' });
  });

  it('is null for anything that is not a bcrypt hash', () => {
    expect(parseBcrypt('$1$abc$def')).toBeNull();
    expect(parseBcrypt('$2b$10$short')).toBeNull();
  });
});

describe('passwordBytes', () => {
  it('counts UTF-8 bytes, the unit bcrypt truncates at', () => {
    expect(passwordBytes('abc')).toBe(3);
    expect(passwordBytes('é')).toBe(2);
    expect(BCRYPT_MAX_BYTES).toBe(72);
  });
});

describe('bcryptJob', () => {
  it('hashes and the hash checks against the same password and not another', async () => {
    const { hash } = (await bcryptJob({ kind: 'hash', password: 'correct horse', cost: 4 })) as { hash: string };
    expect(parseBcrypt(hash)?.cost).toBe(4);
    expect(await bcryptJob({ kind: 'check', password: 'correct horse', hash })).toEqual({ match: true });
    expect(await bcryptJob({ kind: 'check', password: 'wrong horse', hash })).toEqual({ match: false });
  });

  it('matches a known $2a$ hash from another implementation', async () => {
    // From the OpenBSD test vectors: "U*U" at cost 5.
    expect(await bcryptJob({ kind: 'check', password: 'U*U', hash: '$2a$05$CCCCCCCCCCCCCCCCCCCCC.E5YPO9kmyuRGyh0XouQYb4YMJKvyOeW' })).toEqual({ match: true });
  });

  it('refuses a cost outside 4 to 15', async () => {
    await expect(bcryptJob({ kind: 'hash', password: 'x', cost: 3 })).rejects.toThrow(/4 to 15/);
  });
});
