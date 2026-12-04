import { describe, it, expect } from 'vitest';
import { REGEX_PATTERNS, REGEX_LIBRARY } from './regex-library';

describe('the regex library', () => {
  it('has unique ids and about two dozen patterns', () => {
    const ids = REGEX_PATTERNS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(REGEX_PATTERNS.length).toBeGreaterThanOrEqual(24);
  });

  for (const p of REGEX_PATTERNS) {
    describe(p.name, () => {
      it('compiles, with examples both ways', () => {
        expect(() => new RegExp(p.pattern, p.flags)).not.toThrow();
        expect(p.matches.length).toBeGreaterThan(0);
        expect(p.rejects.length).toBeGreaterThan(0);
      });
      it('matches every should-match example', () => {
        for (const s of p.matches) expect(new RegExp(p.pattern, p.flags).test(s), JSON.stringify(s)).toBe(true);
      });
      it('rejects every should-not-match example', () => {
        for (const s of p.rejects) expect(new RegExp(p.pattern, p.flags).test(s), JSON.stringify(s)).toBe(false);
      });
    });
  }

  it('lists each pattern as a copyable entry, with its flags', () => {
    const email = REGEX_LIBRARY.find((e) => e.id === 'email')!;
    expect(email.copy).toBe(REGEX_PATTERNS.find((p) => p.id === 'email')!.pattern);
    expect(email.details?.some((d) => d.label === 'Flags')).toBe(true);
  });
});
