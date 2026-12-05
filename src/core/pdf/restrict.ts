/**
 * Restrict what a PDF lets people do (print, copy, edit, comment) while
 * leaving it open to anyone.
 *
 * Same engine as the password tool (./encrypt, qpdf-wasm), asked for something
 * different: an EMPTY user password, so the file opens for everyone, and an
 * owner password that guards the permission flags. Those flags are a request
 * that PDF readers honour, not encryption that stops a determined person:
 * anyone who can open the file can also strip them with the right program.
 * The page says so; this module only makes sure the request is written
 * correctly.
 *
 * What was checked in a real browser before this was written (2026-12-05):
 * qpdf exits 0 for every combination used here, the output opens with no
 * password, and pdf.js reads back exactly the flags asked for. With 256-bit
 * keys qpdf always leaves "copy for accessibility" on, which is right, so the
 * description below reports it as allowed rather than pretending otherwise.
 */
import { IN, OUT, run } from './encrypt';

export interface Limits {
  print: 'full' | 'low' | 'none';
  copy: boolean;
  /** Changing pages and content: insert, delete, rotate, rewrite. */
  edit: boolean;
  /** Adding comments and filling in form fields. */
  comment: boolean;
}

export type PresetId = 'read-only' | 'print-only' | 'no-copy';

export const PRESETS: readonly { id: PresetId; label: string; limits: Limits }[] = [
  { id: 'read-only', label: 'Read on screen only', limits: { print: 'none', copy: false, edit: false, comment: false } },
  { id: 'print-only', label: 'Read and print', limits: { print: 'full', copy: false, edit: false, comment: false } },
  { id: 'no-copy', label: 'Stop copying and editing', limits: { print: 'full', copy: false, edit: false, comment: true } },
];

export function presetOf(l: Limits): PresetId | null {
  const same = (a: Limits) => a.print === l.print && a.copy === l.copy && a.edit === l.edit && a.comment === l.comment;
  return PRESETS.find((p) => same(p.limits))?.id ?? null;
}

const yn = (b: boolean) => (b ? 'y' : 'n');

export function buildRestrictArgv(ownerPassword: string, l: Limits): string[] {
  // An empty owner password would let any reader lift the limits by "unlocking"
  // with nothing, so it is refused here rather than trusted to the page.
  if (ownerPassword === '') throw new Error('owner password required');
  return [
    '--encrypt',
    '--user-password=',
    `--owner-password=${ownerPassword}`,
    '--bits=256',
    `--print=${l.print}`,
    `--extract=${yn(l.copy)}`,
    `--assemble=${yn(l.edit)}`,
    `--modify-other=${yn(l.edit)}`,
    `--annotate=${yn(l.comment)}`,
    `--form=${yn(l.comment)}`,
    '--',
    IN,
    OUT,
  ];
}

/** No 0/O, 1/l/I: the password may be read off a screen and typed. */
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';

export function makeOwnerPassword(length = 20): string {
  const bytes = crypto.getRandomValues(new Uint8Array(length * 2));
  let out = '';
  // Rejection sampling keeps every character equally likely.
  const limit = 256 - (256 % ALPHABET.length);
  for (const b of bytes) {
    if (b >= limit) continue;
    out += ALPHABET[b % ALPHABET.length];
    if (out.length === length) return out;
  }
  return out + makeOwnerPassword(length - out.length);
}

export async function restrictPdf(bytes: Uint8Array, ownerPassword: string, limits: Limits): Promise<Uint8Array> {
  return run(bytes, buildRestrictArgv(ownerPassword, limits));
}

/** What pdf.js getPermissions() says, in a visitor's words. null means no limits at all. */
export function describePermissions(flags: number[] | null): { restricted: boolean; blocked: string[]; allowed: string[] } {
  if (flags === null) return { restricted: false, blocked: [], allowed: [] };
  const has = (n: number) => flags.includes(n);
  const blocked: string[] = [];
  const allowed: string[] = [];
  const put = (ok: boolean, label: string) => (ok ? allowed : blocked).push(label);
  if (has(4)) allowed.push(has(2048) ? 'Printing' : 'Printing at low resolution only');
  else blocked.push('Printing');
  put(has(16), 'Copying text and images');
  put(has(8) || has(1024), 'Editing pages and content');
  put(has(32) || has(256), 'Comments and form filling');
  put(has(512), 'Reading by screen readers');
  return { restricted: true, blocked, allowed };
}
