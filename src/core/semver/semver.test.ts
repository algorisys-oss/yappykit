import { describe, it, expect } from 'vitest';
import { parseVersion, formatVersion, compareVersions, bump, satisfies, desugarRange } from './semver';

const v = (s: string) => parseVersion(s);
const cmp = (a: string, b: string) => compareVersions(v(a), v(b));

describe('parsing a version (semver 2.0.0)', () => {
  it('splits a full version into its parts', () => {
    expect(v('1.2.3-beta.11+exp.sha.5114f85')).toEqual({
      major: 1,
      minor: 2,
      patch: 3,
      prerelease: ['beta', 11],
      build: ['exp', 'sha', '5114f85'],
    });
  });

  it('accepts a leading v or =, as npm does', () => {
    expect(formatVersion(v('v1.0.0'))).toBe('1.0.0');
    expect(formatVersion(v('=1.0.0'))).toBe('1.0.0');
  });

  it('keeps build metadata with leading zeros and hyphens', () => {
    expect(v('1.0.0+001').build).toEqual(['001']);
    expect(v('1.0.0-x-y-z.--').prerelease).toEqual(['x-y-z', '--']);
  });

  it('says what is wrong with an invalid version', () => {
    expect(() => v('1.2')).toThrow(/three numbers/);
    expect(() => v('1.02.3')).toThrow(/leading zero/);
    expect(() => v('1.2.3-01')).toThrow(/leading zero/);
    expect(() => v('1.2.3-')).toThrow(/empty/);
    expect(() => v('1.2.3-a..b')).toThrow(/empty/);
    expect(() => v('1.2.3-be$ta')).toThrow(/"\$"/);
    expect(() => v('1.a.3')).toThrow(/"a"/);
    expect(() => v('')).toThrow(/Type a version/);
  });
});

describe('comparing versions', () => {
  it('compares numbers as numbers, not text', () => {
    expect(cmp('1.10.0', '1.9.0')).toBe(1);
    expect(cmp('2.0.0', '10.0.0')).toBe(-1);
    expect(cmp('1.2.3', '1.2.3')).toBe(0);
  });

  it('follows the precedence example in the spec', () => {
    const order = ['1.0.0-alpha', '1.0.0-alpha.1', '1.0.0-alpha.beta', '1.0.0-beta', '1.0.0-beta.2', '1.0.0-beta.11', '1.0.0-rc.1', '1.0.0'];
    for (let i = 0; i < order.length - 1; i++) expect(cmp(order[i]!, order[i + 1]!), `${order[i]} < ${order[i + 1]}`).toBe(-1);
  });

  it('ignores build metadata', () => {
    expect(cmp('1.0.0+a', '1.0.0+b')).toBe(0);
  });
});

describe('bumping a version, as npm version does', () => {
  it('bumps a release', () => {
    expect(bump('1.2.3', 'major')).toBe('2.0.0');
    expect(bump('1.2.3', 'minor')).toBe('1.3.0');
    expect(bump('1.2.3', 'patch')).toBe('1.2.4');
  });

  it('turns a pre-release into its release where that is the bump', () => {
    expect(bump('1.2.4-beta.1', 'patch')).toBe('1.2.4');
    expect(bump('1.3.0-beta.1', 'minor')).toBe('1.3.0');
    expect(bump('2.0.0-rc.1', 'major')).toBe('2.0.0');
    expect(bump('1.2.4-beta.1', 'minor')).toBe('1.3.0');
    expect(bump('1.2.4-beta.1', 'major')).toBe('2.0.0');
  });

  it('starts a pre-release', () => {
    expect(bump('1.2.3', 'premajor')).toBe('2.0.0-0');
    expect(bump('1.2.3', 'preminor', 'beta')).toBe('1.3.0-beta.0');
    expect(bump('1.2.3', 'prepatch', 'rc')).toBe('1.2.4-rc.0');
    expect(bump('1.2.3', 'prerelease')).toBe('1.2.4-0');
    expect(bump('1.2.3', 'prerelease', 'alpha')).toBe('1.2.4-alpha.0');
  });

  it('counts up a pre-release, or switches its name', () => {
    expect(bump('1.2.4-0', 'prerelease')).toBe('1.2.4-1');
    expect(bump('1.2.4-beta.0', 'prerelease', 'beta')).toBe('1.2.4-beta.1');
    expect(bump('1.2.4-beta', 'prerelease', 'beta')).toBe('1.2.4-beta.0');
    expect(bump('1.2.4-alpha.3', 'prerelease', 'beta')).toBe('1.2.4-beta.0');
    expect(bump('1.2.4-beta.1', 'prerelease')).toBe('1.2.4-beta.2');
  });

  it('drops build metadata', () => {
    expect(bump('1.2.3+build.7', 'patch')).toBe('1.2.4');
  });
});

describe('desugaring npm ranges (the npm semver README)', () => {
  const cases: [string, string][] = [
    ['1.2.3 - 2.3.4', '>=1.2.3 <=2.3.4'],
    ['1.2 - 2.3.4', '>=1.2.0 <=2.3.4'],
    ['1.2.3 - 2.3', '>=1.2.3 <2.4.0-0'],
    ['1.2.3 - 2', '>=1.2.3 <3.0.0-0'],
    ['*', '>=0.0.0'],
    ['', '>=0.0.0'],
    ['1.x', '>=1.0.0 <2.0.0-0'],
    ['1.2.x', '>=1.2.0 <1.3.0-0'],
    ['1', '>=1.0.0 <2.0.0-0'],
    ['1.2', '>=1.2.0 <1.3.0-0'],
    ['~1.2.3', '>=1.2.3 <1.3.0-0'],
    ['~1.2', '>=1.2.0 <1.3.0-0'],
    ['~1', '>=1.0.0 <2.0.0-0'],
    ['~0.2.3', '>=0.2.3 <0.3.0-0'],
    ['~0.2', '>=0.2.0 <0.3.0-0'],
    ['~0', '>=0.0.0 <1.0.0-0'],
    ['~1.2.3-beta.2', '>=1.2.3-beta.2 <1.3.0-0'],
    ['^1.2.3', '>=1.2.3 <2.0.0-0'],
    ['^0.2.3', '>=0.2.3 <0.3.0-0'],
    ['^0.0.3', '>=0.0.3 <0.0.4-0'],
    ['^1.2.3-beta.2', '>=1.2.3-beta.2 <2.0.0-0'],
    ['^0.0.3-beta', '>=0.0.3-beta <0.0.4-0'],
    ['^1.2.x', '>=1.2.0 <2.0.0-0'],
    ['^0.0.x', '>=0.0.0 <0.1.0-0'],
    ['^0.0', '>=0.0.0 <0.1.0-0'],
    ['^1.x', '>=1.0.0 <2.0.0-0'],
    ['^0.x', '>=0.0.0 <1.0.0-0'],
    ['>1.2', '>=1.3.0'],
    ['<1.2', '<1.2.0-0'],
    ['<=1.2', '<1.3.0-0'],
    ['>= 1.2.7 < 1.3.0', '>=1.2.7 <1.3.0'],
    ['1.2.7 || >=1.2.9 <2.0.0', '1.2.7 || >=1.2.9 <2.0.0'],
  ];
  for (const [range, expected] of cases) {
    it(`${range || '(empty)'} means ${expected}`, () => expect(desugarRange(range)).toBe(expected));
  }

  it('names a range it cannot read', () => {
    expect(() => desugarRange('^1.2.3.4')).toThrow(/"\^1\.2\.3\.4"/);
    expect(() => desugarRange('>>1')).toThrow(/">>1"/);
  });
});

describe('checking a version against a range', () => {
  it('matches the README examples', () => {
    expect(satisfies('1.2.7', '>=1.2.7 <1.3.0')).toBe(true);
    expect(satisfies('1.2.8', '>=1.2.7 <1.3.0')).toBe(true);
    expect(satisfies('1.2.99', '>=1.2.7 <1.3.0')).toBe(true);
    expect(satisfies('1.2.6', '>=1.2.7 <1.3.0')).toBe(false);
    expect(satisfies('1.3.0', '>=1.2.7 <1.3.0')).toBe(false);
    expect(satisfies('1.1.0', '>=1.2.7 <1.3.0')).toBe(false);

    expect(satisfies('1.2.7', '1.2.7 || >=1.2.9 <2.0.0')).toBe(true);
    expect(satisfies('1.2.9', '1.2.7 || >=1.2.9 <2.0.0')).toBe(true);
    expect(satisfies('1.4.6', '1.2.7 || >=1.2.9 <2.0.0')).toBe(true);
    expect(satisfies('1.2.8', '1.2.7 || >=1.2.9 <2.0.0')).toBe(false);
    expect(satisfies('2.0.0', '1.2.7 || >=1.2.9 <2.0.0')).toBe(false);
  });

  it('lets a pre-release match only a comparator on the same version tuple', () => {
    expect(satisfies('3.4.5-alpha.9', '>1.2.3-alpha.3')).toBe(false);
    expect(satisfies('1.2.3-alpha.7', '>1.2.3-alpha.3')).toBe(true);
    expect(satisfies('1.2.3-alpha.1', '>1.2.3-alpha.3')).toBe(false);
    expect(satisfies('3.4.5', '>1.2.3-alpha.3')).toBe(true);
    expect(satisfies('1.2.4-beta.1', '^1.2.3')).toBe(false);
    expect(satisfies('1.2.3-beta.4', '^1.2.3-beta.2')).toBe(true);
    expect(satisfies('1.2.4-beta.2', '^1.2.3-beta.2')).toBe(false);
  });

  it('does what caret and tilde promise', () => {
    expect(satisfies('1.9.9', '^1.2.3')).toBe(true);
    expect(satisfies('2.0.0', '^1.2.3')).toBe(false);
    expect(satisfies('0.2.9', '^0.2.3')).toBe(true);
    expect(satisfies('0.3.0', '^0.2.3')).toBe(false);
    expect(satisfies('1.2.9', '~1.2.3')).toBe(true);
    expect(satisfies('1.3.0', '~1.2.3')).toBe(false);
    expect(satisfies('5.0.0', '*')).toBe(true);
  });
});

describe('including pre-releases, as npm --include-prerelease does', () => {
  it('lets any pre-release that sits inside the bounds match', () => {
    expect(satisfies('1.2.4-beta.1', '^1.2.3', { includePrerelease: true })).toBe(true);
    expect(satisfies('2.0.0-beta.1', '^1.2.3', { includePrerelease: true })).toBe(false);
  });
});

describe('the worked example on the page', () => {
  it('matches what the article says', () => {
    expect(satisfies('1.4.2-beta.3', '^1.4.0')).toBe(false);
    expect(satisfies('1.4.2-beta.3', '^1.4.2-beta.0')).toBe(true);
    expect(satisfies('1.4.2-beta.7', '^1.4.2-beta.0')).toBe(true);
    expect(satisfies('1.4.3-beta.1', '^1.4.2-beta.0')).toBe(false);
    expect(satisfies('1.5.0-beta.1', '^1.5.0-beta.0')).toBe(true);
    expect(desugarRange('^0.4.0')).toBe('>=0.4.0 <0.5.0-0');
    expect(bump('1.4.2-beta.3', 'patch')).toBe('1.4.2');
    expect(bump('1.4.2-beta.3', 'minor')).toBe('1.5.0');
    expect(bump('1.4.2-beta.3', 'major')).toBe('2.0.0');
    expect(bump('1.4.2-beta.3', 'prerelease', 'beta')).toBe('1.4.2-beta.4');
    expect(bump('1.4.2-beta.3', 'preminor', 'rc')).toBe('1.5.0-rc.0');
  });
});
