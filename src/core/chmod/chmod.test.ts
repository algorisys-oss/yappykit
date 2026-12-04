import { describe, it, expect } from 'vitest';
import { chmodArgs, shellQuote, parseOctal, parseSymbolic, toOctal, toSymbolic, describeMode, fromUmask, hasBit, withBit, BITS } from './chmod';

describe('octal modes', () => {
  it('reads three and four digit modes', () => {
    expect(parseOctal('755')).toBe(0o755);
    expect(parseOctal('0644')).toBe(0o644);
    expect(parseOctal('4755')).toBe(0o4755);
    expect(parseOctal(' 1777 ')).toBe(0o1777);
  });

  it('names a digit that is not octal, and refuses the wrong length', () => {
    expect(() => parseOctal('789')).toThrow(/"8" at position 2 is not an octal digit/);
    expect(() => parseOctal('75')).toThrow(/3 or 4 digits/);
    expect(() => parseOctal('07555')).toThrow(/3 or 4 digits/);
  });

  it('writes three digits, or four when a special bit is set', () => {
    expect(toOctal(0o755)).toBe('755');
    expect(toOctal(0o600)).toBe('600');
    expect(toOctal(0o4755)).toBe('4755');
    expect(toOctal(0o1777)).toBe('1777');
  });
});

describe('symbolic modes', () => {
  it('writes the nine ls characters, with s and t for the special bits', () => {
    expect(toSymbolic(0o755)).toBe('rwxr-xr-x');
    expect(toSymbolic(0o644)).toBe('rw-r--r--');
    expect(toSymbolic(0o4755)).toBe('rwsr-xr-x');
    expect(toSymbolic(0o4644)).toBe('rwSr--r--');
    expect(toSymbolic(0o2750)).toBe('rwxr-s---');
    expect(toSymbolic(0o1777)).toBe('rwxrwxrwt');
    expect(toSymbolic(0o1776)).toBe('rwxrwxrwT');
  });

  it('reads nine characters, or ten from ls -l with the file type first', () => {
    expect(parseSymbolic('rwxr-xr-x')).toBe(0o755);
    expect(parseSymbolic('-rw-r--r--')).toBe(0o644);
    expect(parseSymbolic('drwxrwxrwt')).toBe(0o1777);
    expect(parseSymbolic('rwSr--r--')).toBe(0o4644);
    expect(parseSymbolic('rwxr-s---')).toBe(0o2750);
  });

  it('round-trips every mode', () => {
    for (let m = 0; m <= 0o7777; m++) expect(parseSymbolic(toSymbolic(m))).toBe(m);
  });

  it('names the character that does not belong in its place', () => {
    expect(() => parseSymbolic('rwxr-xr-q')).toThrow(/"q" at position 9/);
    expect(() => parseSymbolic('wrxr-xr-x')).toThrow(/"w" at position 1/);
    expect(() => parseSymbolic('rwx')).toThrow(/9 characters/);
  });
});

describe('single bits', () => {
  it('sets and clears one bit', () => {
    expect(hasBit(0o755, BITS.groupWrite)).toBe(false);
    expect(withBit(0o755, BITS.groupWrite, true)).toBe(0o775);
    expect(withBit(0o775, BITS.ownerRead, false)).toBe(0o375);
    expect(withBit(0o755, BITS.setuid, true)).toBe(0o4755);
  });
});

describe('describing a mode in words', () => {
  it('says what each class can do', () => {
    expect(describeMode(0o755)).toBe('Owner can read, write and run it. Group can read and run it. Others can read and run it.');
    expect(describeMode(0o600)).toBe('Owner can read and write it. Group can do nothing. Others can do nothing.');
  });

  it('mentions the special bits', () => {
    expect(describeMode(0o4755)).toContain('runs as its owner');
    expect(describeMode(0o2755)).toContain('runs as its group');
    expect(describeMode(0o1777)).toContain('only their owner can delete');
  });
});

describe('umask', () => {
  it('turns a umask into the default modes for new files and folders', () => {
    expect(fromUmask('022')).toEqual({ umask: 0o022, file: 0o644, dir: 0o755 });
    expect(fromUmask('0027')).toEqual({ umask: 0o027, file: 0o640, dir: 0o750 });
    expect(fromUmask('077')).toEqual({ umask: 0o077, file: 0o600, dir: 0o700 });
    expect(fromUmask('2')).toEqual({ umask: 0o002, file: 0o664, dir: 0o775 });
    // Clearing bits, not subtracting: 666 - 033 would be 633.
    expect(fromUmask('033').file).toBe(0o644);
  });

  it('names a bad umask digit', () => {
    expect(() => fromUmask('029')).toThrow(/"9" at position 3/);
  });
});

describe('the chmod command', () => {
  it('writes the symbolic form chmod accepts', () => {
    expect(chmodArgs(0o755)).toBe('u=rwx,g=rx,o=rx');
    expect(chmodArgs(0o600)).toBe('u=rw,g=,o=');
    expect(chmodArgs(0o4755)).toBe('u=rwx,g=rx,o=rx,u+s');
    expect(chmodArgs(0o3775)).toBe('u=rwx,g=rwx,o=rx,g+s,+t');
  });

  it('quotes a file name only when the shell needs it', () => {
    expect(shellQuote('deploy.sh')).toBe('deploy.sh');
    expect(shellQuote('my file.txt')).toBe("'my file.txt'");
    expect(shellQuote("it's")).toBe("'it'\\''s'");
    expect(shellQuote('')).toBe("''");
  });
});
