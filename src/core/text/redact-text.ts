/**
 * Masking personal details in pasted text: email addresses, phone numbers,
 * card numbers, IBANs, IP addresses and any words the visitor names.
 *
 * Patterns find candidates and checksums decide: a card number must pass the
 * Luhn check and an IBAN the mod-97 check, so an order number of the right
 * length is left alone. Emails and phones reuse the patterns in ./extract, so
 * the extractor and the redactor agree on what an address looks like.
 *
 * Kinds are applied in a fixed priority and a span that one kind claimed is
 * not taken again: the phone pattern alone would happily read part of a card
 * number or an IPv4 address as a phone, and the stricter kinds go first.
 *
 * This is pattern matching, not understanding. A name written in prose is not
 * found unless it is given as a custom word; the page says so.
 */
import { extract } from './extract';

export type PiiKind = 'email' | 'iban' | 'card' | 'ip' | 'phone';
export type FoundKind = PiiKind | 'custom';
export type MaskStyle = 'label' | 'block' | 'stars';

export const ALL_KINDS: readonly PiiKind[] = ['email', 'iban', 'card', 'ip', 'phone'];

/**
 * Two million characters (about 2 MB of text, a long book) redact in well
 * under a second; past that the page could freeze, so it refuses and says so.
 */
export const MAX_REDACT_CHARS = 2_000_000;

export interface FoundItem {
  kind: FoundKind;
  value: string;
  count: number;
}

export interface Redaction {
  text: string;
  /** One row per distinct value, in the order each first appears. */
  found: FoundItem[];
  total: number;
}

const LABEL: Record<FoundKind, string> = {
  email: '[EMAIL]',
  phone: '[PHONE]',
  card: '[CARD]',
  iban: '[IBAN]',
  ip: '[IP]',
  custom: '[REDACTED]',
};

// 13 to 19 digits, single spaces or hyphens allowed between them.
const CARD = /(?<![\d-])\d(?:[ -]?\d){12,18}(?![\d])/g;
// Country code, check digits, then 11 to 30 letters or digits, often in groups of four.
const IBAN = /(?<![A-Za-z0-9])[A-Z]{2}\d{2}(?: ?[A-Z0-9]){11,30}(?![A-Za-z0-9])/g;
const OCTET = '(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)';
const IPV4 = new RegExp(`(?<![\\d.])(?:${OCTET}\\.){3}${OCTET}(?!\\d)(?!\\.\\d)`, 'g');
// A loose candidate; the URL parser then decides whether it is a real IPv6 address.
const IPV6 = /(?<![\w:])(?:[0-9A-Fa-f]{0,4}:){2,7}[0-9A-Fa-f]{0,4}(?![\w:])/g;

export function luhnValid(digits: string): boolean {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = digits.charCodeAt(digits.length - 1 - i) - 48;
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return digits.length > 0 && sum % 10 === 0;
}

export function ibanValid(compact: string): boolean {
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(compact)) return false;
  const moved = compact.slice(4) + compact.slice(0, 4);
  // Digit by digit, so the 30-odd digit number never needs a BigInt.
  let rem = 0;
  for (const ch of moved) {
    const v = ch >= 'A' ? String(ch.charCodeAt(0) - 55) : ch;
    for (const d of v) rem = (rem * 10 + (d.charCodeAt(0) - 48)) % 97;
  }
  return rem === 1;
}

function isIpv6(s: string): boolean {
  if (!/[0-9A-Fa-f]/.test(s) || (!s.includes('::') && s.split(':').length !== 8)) return false;
  try {
    new URL(`http://[${s}]/`);
    return true;
  } catch {
    return false;
  }
}

type Span = { start: number; end: number };

function regexSpans(text: string, re: RegExp, keep: (m: string) => string | null): Span[] {
  const out: Span[] = [];
  for (const m of text.matchAll(re)) {
    const v = keep(m[0]);
    if (v) out.push({ start: m.index, end: m.index + v.length });
  }
  return out;
}

/** Positions of values that ./extract returned in order, found again in the text. */
function locate(text: string, values: readonly string[]): Span[] {
  const out: Span[] = [];
  let from = 0;
  for (const v of values) {
    const at = text.indexOf(v, from);
    if (at < 0) continue;
    out.push({ start: at, end: at + v.length });
    from = at + v.length;
  }
  return out;
}

/** The longest leading run of space-separated groups that passes mod 97, if any. */
function ibanPrefix(raw: string): string | null {
  const groups = raw.split(' ');
  for (let n = groups.length; n > 0; n--) {
    const candidate = groups.slice(0, n).join(' ');
    if (ibanValid(candidate.replace(/ /g, ''))) return candidate;
  }
  return null;
}

function spansFor(text: string, kind: PiiKind): Span[] {
  switch (kind) {
    case 'email':
      return locate(text, extract(text, 'emails', { dedupe: false }));
    case 'phone':
      // The shared pattern happily stops after 12 digits of a 16-digit number;
      // a match that runs straight on into more digits is part of something longer.
      return locate(text, extract(text, 'phones', { dedupe: false })).filter(
        (s) => !/^[ .-]?\d/.test(text.slice(s.end, s.end + 2)) && !/\d[ .-]?$/.test(text.slice(Math.max(0, s.start - 2), s.start)),
      );
    case 'card':
      return regexSpans(text, CARD, (m) => (luhnValid(m.replace(/\D/g, '')) ? m : null));
    case 'iban':
      return regexSpans(text, IBAN, ibanPrefix);
    case 'ip':
      return [...regexSpans(text, IPV4, (m) => m), ...regexSpans(text, IPV6, (m) => (isIpv6(m) ? m : null))];
  }
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Custom words from a box: split on commas and new lines, blanks and repeats dropped. */
export function parseWords(raw: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of raw.split(/[,\n]/)) {
    const w = part.trim();
    if (!w || seen.has(w.toLowerCase())) continue;
    seen.add(w.toLowerCase());
    out.push(w);
  }
  return out;
}

function wordSpans(text: string, words: readonly string[]): Span[] {
  if (words.length === 0) return [];
  // Longest first, so "Jane Roe" wins over "Jane" where both are listed.
  const alt = [...words].sort((a, b) => b.length - a.length).map(escapeRegex).join('|');
  const re = new RegExp(`(?<![\\p{L}\\p{N}_])(?:${alt})(?![\\p{L}\\p{N}_])`, 'giu');
  return regexSpans(text, re, (m) => m);
}

function maskFor(kind: FoundKind, value: string, style: MaskStyle): string {
  if (style === 'label') return LABEL[kind];
  const n = [...value].length;
  return (style === 'block' ? '█' : '*').repeat(n);
}

export function redactText(
  text: string,
  opts: { kinds: readonly PiiKind[]; words: readonly string[]; mask: MaskStyle },
): Redaction {
  if (text.length > MAX_REDACT_CHARS) {
    const mb = (text.length / 1_000_000).toFixed(1);
    throw new Error(`That is ${mb} MB of text. This tool takes up to 2 MB at a time: split it and redact it in parts.`);
  }
  const taken = new Uint8Array(text.length);
  const claimed: (Span & { kind: FoundKind })[] = [];
  const claim = (kind: FoundKind, spans: Span[]) => {
    for (const s of spans) {
      let free = true;
      for (let i = s.start; i < s.end; i++) {
        if (taken[i]) {
          free = false;
          break;
        }
      }
      if (!free) continue;
      taken.fill(1, s.start, s.end);
      claimed.push({ ...s, kind });
    }
  };
  for (const kind of ALL_KINDS) if (opts.kinds.includes(kind)) claim(kind, spansFor(text, kind));
  claim('custom', wordSpans(text, opts.words));

  claimed.sort((a, b) => a.start - b.start);
  const found: FoundItem[] = [];
  const index = new Map<string, FoundItem>();
  let out = '';
  let at = 0;
  for (const s of claimed) {
    const value = text.slice(s.start, s.end);
    out += text.slice(at, s.start) + maskFor(s.kind, value, opts.mask);
    at = s.end;
    const key = `${s.kind}\u0000${value}`;
    const row = index.get(key);
    if (row) row.count++;
    else {
      const item = { kind: s.kind, value, count: 1 };
      index.set(key, item);
      found.push(item);
    }
  }
  out += text.slice(at);
  return { text: out, found, total: claimed.length };
}
