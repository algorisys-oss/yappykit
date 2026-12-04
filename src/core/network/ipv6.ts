/**
 * IPv6 addresses for the IPv6 calculator and the IPv4-mapped forms of the
 * address converter. An address is a 128-bit BigInt.
 *
 * Writing one back follows RFC 5952, the rule every tool is meant to agree on:
 * lower case, no leading zeros in a group, and "::" for the LONGEST run of two
 * or more zero groups (the first, if two runs tie). An IPv4-mapped address
 * keeps its dotted tail.
 */

const ALL = (1n << 128n) - 1n;
const MAPPED_PREFIX = 0xffffn << 32n;

function parseIPv4Tail(s: string, whole: string): bigint {
  const parts = s.split('.');
  if (parts.length !== 4 || parts.some((p) => !/^\d{1,3}$/.test(p) || Number(p) > 255)) {
    throw new Error(`"${s}" at the end of "${whole}" is not a valid IPv4 address.`);
  }
  return parts.reduce((n, p) => (n << 8n) | BigInt(p), 0n);
}

function groupsOf(part: string, whole: string): bigint[] {
  if (part === '') return [];
  const out: bigint[] = [];
  const pieces = part.split(':');
  pieces.forEach((g, i) => {
    if (i === pieces.length - 1 && g.includes('.')) {
      const v4 = parseIPv4Tail(g, whole);
      out.push(v4 >> 16n, v4 & 0xffffn);
      return;
    }
    if (g === '') throw new Error(`"${whole}" has an empty group. Use "::" once to stand for a run of zero groups.`);
    const bad = /[^0-9a-f]/i.exec(g);
    if (bad) throw new Error(`"${bad[0]}" in "${whole}" is not a hex digit (0-9, a-f).`);
    if (g.length > 4) throw new Error(`"${g}" in "${whole}" is too long: each group is at most four hex digits.`);
    out.push(BigInt(`0x${g}`));
  });
  return out;
}

export function parseIPv6(input: string): bigint {
  const s = input.trim();
  if (s === '') throw new Error('Type an IPv6 address, such as 2001:db8::1.');
  const halves = s.split('::');
  if (halves.length > 2) throw new Error(`"${s}" is not valid: "::" can appear only once in an address.`);
  if (halves.length === 2 && halves[0]!.includes('.')) throw new Error(`"${s}" is not valid: an IPv4 part can only come at the end.`);
  const head = groupsOf(halves[0]!, s);
  const tail = halves.length === 2 ? groupsOf(halves[1]!, s) : [];
  const given = head.length + tail.length;
  if (halves.length === 1 ? given !== 8 : given > 7) {
    throw new Error(
      `"${s}" has ${given} groups. An IPv6 address has eight groups of up to four hex digits, or fewer with "::" standing in for the missing zeros.`,
    );
  }
  const groups = [...head, ...Array<bigint>(8 - given).fill(0n), ...tail];
  return groups.reduce((n, g) => (n << 16n) | g, 0n);
}

/** An address as pasted from a config file or a URL: brackets, a %zone and a /prefix are allowed. */
export function parseIPv6Input(input: string): { value: bigint; zone: string; prefix: number | null } {
  let s = input.trim();
  let prefix: number | null = null;
  const slash = s.lastIndexOf('/');
  if (slash !== -1) {
    const p = s.slice(slash + 1);
    if (!/^\d+$/.test(p) || Number(p) > 128) throw new Error(`"/${p}" is not a prefix length: use a number from 0 to 128, such as /64.`);
    prefix = Number(p);
    s = s.slice(0, slash);
  }
  if (s.startsWith('[') && s.endsWith(']')) s = s.slice(1, -1);
  let zone = '';
  const pct = s.indexOf('%');
  if (pct !== -1) {
    zone = s.slice(pct + 1);
    s = s.slice(0, pct);
  }
  return { value: parseIPv6(s), zone, prefix };
}

const groups = (n: bigint): number[] => Array.from({ length: 8 }, (_, i) => Number((n >> BigInt((7 - i) * 16)) & 0xffffn));

export function expandIPv6(n: bigint): string {
  return groups(n)
    .map((g) => g.toString(16).padStart(4, '0'))
    .join(':');
}

export function compressIPv6(n: bigint): string {
  if (n >> 32n === 0xffffn) {
    const v4 = Number(n & 0xffffffffn);
    return `::ffff:${[v4 >>> 24, (v4 >>> 16) & 255, (v4 >>> 8) & 255, v4 & 255].join('.')}`;
  }
  const g = groups(n);
  let best = { at: -1, len: 1 };
  for (let i = 0; i < 8; ) {
    if (g[i] !== 0) {
      i += 1;
      continue;
    }
    let j = i;
    while (j < 8 && g[j] === 0) j += 1;
    if (j - i > best.len) best = { at: i, len: j - i };
    i = j;
  }
  const hex = g.map((x) => x.toString(16));
  if (best.at === -1) return hex.join(':');
  return `${hex.slice(0, best.at).join(':')}::${hex.slice(best.at + best.len).join(':')}`;
}

export function reverseIPv6(n: bigint): string {
  return `${[...n.toString(16).padStart(32, '0')].reverse().join('.')}.ip6.arpa`;
}

export interface IPv6Prefix {
  network: bigint;
  last: bigint;
  total: bigint;
  /** How many /64 networks, the standard size of one LAN, fit inside. */
  subnets64: bigint;
}

export function ipv6Prefix(n: bigint, prefix: number): IPv6Prefix {
  const host = (1n << BigInt(128 - prefix)) - 1n;
  const network = n & (ALL ^ host);
  return {
    network,
    last: network | host,
    total: host + 1n,
    subnets64: prefix <= 64 ? 1n << BigInt(64 - prefix) : 0n,
  };
}

const within = (n: bigint, base: string, prefix: number) => ipv6Prefix(n, prefix).network === parseIPv6(base);

export function ipv6Kind(n: bigint): string {
  if (n === 0n) return 'Unspecified (::): no address yet';
  if (n === 1n) return 'Loopback (::1): this same computer';
  if (n >> 32n === MAPPED_PREFIX >> 32n) return 'IPv4-mapped (::ffff:0:0/96): an IPv4 address written as IPv6';
  if (within(n, 'fe80::', 10)) return 'Link-local (fe80::/10): only valid on one network segment';
  if (within(n, 'fc00::', 7)) return 'Unique local (fc00::/7): private, like 10.0.0.0/8 in IPv4';
  if (within(n, 'ff00::', 8)) return 'Multicast (ff00::/8): one sender, many listeners';
  if (within(n, '2001:db8::', 32)) return 'Documentation (2001:db8::/32): for examples, never used on a real network';
  if (within(n, '64:ff9b::', 96)) return 'NAT64 (64:ff9b::/96): an IPv4 address reached from IPv6';
  if (within(n, '2002::', 16)) return '6to4 (2002::/16): an old IPv6-over-IPv4 transition range';
  if (within(n, '2000::', 3)) return 'Global unicast (2000::/3): a public internet address';
  return 'Reserved: not assigned for general use';
}
