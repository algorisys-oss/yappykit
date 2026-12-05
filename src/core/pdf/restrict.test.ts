import { describe, it, expect } from 'vitest';
import {
  PRESETS,
  presetOf,
  buildRestrictArgv,
  makeOwnerPassword,
  describePermissions,
  type Limits,
} from './restrict';

const READ_ONLY: Limits = { print: 'none', copy: false, edit: false, comment: false };

describe('the presets', () => {
  it('offer reading on screen only, reading and printing, and stopping copying', () => {
    expect(PRESETS.map((p) => p.id)).toEqual(['read-only', 'print-only', 'no-copy']);
    expect(PRESETS[0]!.limits).toEqual(READ_ONLY);
    expect(PRESETS[1]!.limits).toEqual({ print: 'full', copy: false, edit: false, comment: false });
    expect(PRESETS[2]!.limits).toEqual({ print: 'full', copy: false, edit: false, comment: true });
  });

  it('names the preset a set of limits matches, or none when it was changed by hand', () => {
    expect(presetOf(READ_ONLY)).toBe('read-only');
    expect(presetOf({ ...READ_ONLY, print: 'low' })).toBeNull();
  });
});

describe('buildRestrictArgv', () => {
  const argv = buildRestrictArgv('owner-secret', READ_ONLY);

  it('leaves the file open to anyone: the user password is empty', () => {
    expect(argv).toContain('--user-password=');
  });

  it('always sets the owner password, which is what keeps the limits in place', () => {
    expect(argv).toContain('--owner-password=owner-secret');
    expect(() => buildRestrictArgv('', READ_ONLY)).toThrow();
  });

  it('asks for AES-256', () => {
    expect(argv).toContain('--bits=256');
  });

  it('turns each limit into qpdf’s own switches', () => {
    expect(argv).toEqual(
      expect.arrayContaining(['--print=none', '--extract=n', '--assemble=n', '--modify-other=n', '--annotate=n', '--form=n']),
    );
    const open = buildRestrictArgv('x', { print: 'low', copy: true, edit: true, comment: true });
    expect(open).toEqual(
      expect.arrayContaining(['--print=low', '--extract=y', '--assemble=y', '--modify-other=y', '--annotate=y', '--form=y']),
    );
  });

  it('ends with the -- separator and the two paths', () => {
    expect(argv.slice(-3)).toEqual(['--', '/in.pdf', '/out.pdf']);
  });
});

describe('makeOwnerPassword', () => {
  it('makes a long password from an unambiguous alphabet', () => {
    const p = makeOwnerPassword();
    expect(p).toMatch(/^[A-HJ-NP-Za-km-z2-9]{20}$/);
    expect(makeOwnerPassword()).not.toBe(p);
  });
});

describe('describePermissions', () => {
  // pdf.js getPermissions() flags: 4 print, 8 modify, 16 copy, 32 annotate,
  // 256 fill forms, 512 copy for accessibility, 1024 assemble, 2048 print high quality.
  it('reports a file with no limits as such', () => {
    expect(describePermissions(null)).toEqual({ restricted: false, blocked: [], allowed: [] });
  });

  it('lists what a fully restricted file blocks, keeping screen readers allowed', () => {
    const d = describePermissions([512]);
    expect(d.restricted).toBe(true);
    expect(d.blocked).toEqual(['Printing', 'Copying text and images', 'Editing pages and content', 'Comments and form filling']);
    expect(d.allowed).toEqual(['Reading by screen readers']);
  });

  it('tells low-resolution printing apart from full printing', () => {
    const d = describePermissions([4, 16, 512]);
    expect(d.allowed).toContain('Printing at low resolution only');
    expect(d.allowed).toContain('Copying text and images');
    expect(d.blocked).not.toContain('Printing');
    expect(describePermissions([4, 2048]).allowed).toContain('Printing');
  });
});
