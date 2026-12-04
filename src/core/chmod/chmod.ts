/**
 * Unix permission modes: the 12 bits behind "755", "rwxr-xr-x" and chmod.
 *
 * A mode is a plain number from 0 to 0o7777. The three ways people write it
 * (octal digits, the ls -l letters, a grid of checkboxes) are all views of that
 * one number, so the page converts each to the number and back, and the three
 * can never disagree.
 */

export const BITS = {
  setuid: 0o4000,
  setgid: 0o2000,
  sticky: 0o1000,
  ownerRead: 0o400,
  ownerWrite: 0o200,
  ownerExec: 0o100,
  groupRead: 0o040,
  groupWrite: 0o020,
  groupExec: 0o010,
  othersRead: 0o004,
  othersWrite: 0o002,
  othersExec: 0o001,
} as const;

export const hasBit = (mode: number, bit: number): boolean => (mode & bit) !== 0;
export const withBit = (mode: number, bit: number, on: boolean): number => (on ? mode | bit : mode & ~bit);

function readOctalDigits(input: string, maxLength: number, minLength: number, wrongLength: string): number {
  const s = input.trim();
  for (let i = 0; i < s.length; i++) {
    if (!/[0-7]/.test(s[i]!)) throw new Error(`"${s[i]}" at position ${i + 1} is not an octal digit. Use only the digits 0 to 7.`);
  }
  if (s.length < minLength || s.length > maxLength) throw new Error(wrongLength);
  return parseInt(s, 8);
}

export function parseOctal(input: string): number {
  return readOctalDigits(input, 4, 3, 'An octal mode has 3 or 4 digits, like 755 or 4755.');
}

export function toOctal(mode: number): string {
  const s = (mode & 0o7777).toString(8);
  return mode & 0o7000 ? s.padStart(4, '0') : s.padStart(3, '0');
}

/** The three letters of one class. `special` is s (setuid, setgid) or t (sticky) in the execute slot. */
function triad(mode: number, r: number, w: number, x: number, specialBit: number, special: 's' | 't'): string {
  const exec = hasBit(mode, x);
  const sp = hasBit(mode, specialBit);
  const last = sp ? (exec ? special : special.toUpperCase()) : exec ? 'x' : '-';
  return (hasBit(mode, r) ? 'r' : '-') + (hasBit(mode, w) ? 'w' : '-') + last;
}

export function toSymbolic(mode: number): string {
  const B = BITS;
  return (
    triad(mode, B.ownerRead, B.ownerWrite, B.ownerExec, B.setuid, 's') +
    triad(mode, B.groupRead, B.groupWrite, B.groupExec, B.setgid, 's') +
    triad(mode, B.othersRead, B.othersWrite, B.othersExec, B.sticky, 't')
  );
}

const FILE_TYPES = '-dlcbps';

/** "rwxr-xr-x", or "-rwxr-xr-x" / "drwxrwxrwt" as ls -l prints it. */
export function parseSymbolic(input: string): number {
  let s = input.trim();
  let offset = 0;
  if (s.length === 10 && FILE_TYPES.includes(s[0]!)) {
    s = s.slice(1);
    offset = 1;
  }
  if (s.length !== 9) throw new Error('A symbolic mode has 9 characters, like rwxr-xr-x (or 10 from ls -l, like -rwxr-xr-x).');
  const B = BITS;
  const slots: { ok: string; bits: number[] }[] = [
    { ok: 'r', bits: [B.ownerRead] },
    { ok: 'w', bits: [B.ownerWrite] },
    { ok: 'xsS', bits: [B.ownerExec, B.setuid] },
    { ok: 'r', bits: [B.groupRead] },
    { ok: 'w', bits: [B.groupWrite] },
    { ok: 'xsS', bits: [B.groupExec, B.setgid] },
    { ok: 'r', bits: [B.othersRead] },
    { ok: 'w', bits: [B.othersWrite] },
    { ok: 'xtT', bits: [B.othersExec, B.sticky] },
  ];
  let mode = 0;
  slots.forEach((slot, i) => {
    const ch = s[i]!;
    if (ch === '-') return;
    if (!slot.ok.includes(ch)) {
      const allowed = [...slot.ok].map((c) => `"${c}"`).join(', ');
      throw new Error(`"${ch}" at position ${i + 1 + offset} does not belong there. That place takes ${allowed} or "-".`);
    }
    const [plain, special] = slot.bits as [number, number | undefined];
    if (ch === ch.toLowerCase() && 'rwx'.includes(ch)) mode |= plain;
    else if (ch === 's' || ch === 't') mode |= plain | special!;
    else mode |= special!; // S or T: the special bit without execute
  });
  return mode;
}

function can(mode: number, r: number, w: number, x: number): string {
  const verbs = [hasBit(mode, r) && 'read', hasBit(mode, w) && 'write', hasBit(mode, x) && 'run'].filter(Boolean) as string[];
  if (verbs.length === 0) return 'can do nothing';
  const list = verbs.length === 1 ? verbs[0] : `${verbs.slice(0, -1).join(', ')} and ${verbs[verbs.length - 1]}`;
  return `can ${list} it`;
}

/** The mode in sentences, as a person would explain it. */
export function describeMode(mode: number): string {
  const B = BITS;
  const parts = [
    `Owner ${can(mode, B.ownerRead, B.ownerWrite, B.ownerExec)}.`,
    `Group ${can(mode, B.groupRead, B.groupWrite, B.groupExec)}.`,
    `Others ${can(mode, B.othersRead, B.othersWrite, B.othersExec)}.`,
  ];
  if (hasBit(mode, B.setuid)) parts.push('As a program, it runs as its owner, whoever starts it (setuid).');
  if (hasBit(mode, B.setgid)) parts.push('As a program, it runs as its group; on a folder, new files inherit the folder’s group (setgid).');
  if (hasBit(mode, B.sticky)) parts.push('On a folder, only their owner can delete the files in it (sticky).');
  return parts.join(' ');
}

export interface UmaskResult {
  umask: number;
  /** New files start from 666: programs are not made runnable by default. */
  file: number;
  /** New folders start from 777: a folder needs x to be entered. */
  dir: number;
}

export function fromUmask(input: string): UmaskResult {
  const umask = readOctalDigits(input, 4, 1, 'A umask has 1 to 4 octal digits, like 022 or 0027.') & 0o777;
  return { umask, file: 0o666 & ~umask, dir: 0o777 & ~umask };
}

/** The same mode as chmod's symbolic argument: "u=rwx,g=rx,o=rx", plus u+s, g+s or +t for the special bits. */
export function chmodArgs(mode: number): string {
  const B = BITS;
  const who = (r: number, w: number, x: number) =>
    (hasBit(mode, r) ? 'r' : '') + (hasBit(mode, w) ? 'w' : '') + (hasBit(mode, x) ? 'x' : '');
  const parts = [
    `u=${who(B.ownerRead, B.ownerWrite, B.ownerExec)}`,
    `g=${who(B.groupRead, B.groupWrite, B.groupExec)}`,
    `o=${who(B.othersRead, B.othersWrite, B.othersExec)}`,
  ];
  if (hasBit(mode, B.setuid)) parts.push('u+s');
  if (hasBit(mode, B.setgid)) parts.push('g+s');
  if (hasBit(mode, B.sticky)) parts.push('+t');
  return parts.join(',');
}

/** A file name as a POSIX shell reads it: bare when safe, else in single quotes. */
export function shellQuote(name: string): string {
  if (/^[A-Za-z0-9._\/+-]+$/.test(name) && !name.startsWith('-')) return name;
  return `'${name.replace(/'/g, `'\\''`)}'`;
}
