/**
 * IPv4 arithmetic for the subnet calculator, the subnet splitter, range to
 * CIDR and the address converter.
 *
 * An address is held as an unsigned 32-bit number in a plain JS number (up to
 * 2^32 - 1, well inside the 2^53 a double holds exactly). Bitwise operators
 * work on SIGNED 32-bit values, so every result that can set the top bit goes
 * through `>>> 0` to come back unsigned.
 *
 * Errors are written for the person who typed the address: they name the part
 * that is wrong and what would be right.
 */
import { parseIPv6 } from './ipv6';

export const MAX_IPV4 = 0xffffffff;

export function parseIPv4(input: string): number {
  const s = input.trim();
  if (s === '') throw new Error('Type an IPv4 address, such as 192.168.1.1.');
  const parts = s.split('.');
  if (parts.length !== 4) {
    throw new Error(`"${s}" is not an IPv4 address: it needs four numbers separated by dots, such as 192.168.1.1.`);
  }
  let n = 0;
  for (const p of parts) {
    if (!/^\d+$/.test(p)) throw new Error(`"${p}" in "${s}" is not a number from 0 to 255.`);
    if (p.length > 1 && p.startsWith('0')) {
      throw new Error(
        `"${p}" in "${s}" has a leading zero. Some programs read that as octal (010 is 8) and others as decimal, so write it without the zero.`,
      );
    }
    const v = Number(p);
    if (v > 255) throw new Error(`"${p}" in "${s}" is too big: each part is a number from 0 to 255.`);
    n = n * 256 + v;
  }
  return n;
}

export function formatIPv4(n: number): string {
  return [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
}

export const maskFromPrefix = (prefix: number): number => (prefix === 0 ? 0 : (MAX_IPV4 << (32 - prefix)) >>> 0);

export function prefixFromMask(mask: number): number {
  const inverted = ~mask >>> 0;
  // A real mask is ones then zeros, so its inverse plus one is a power of two.
  if ((inverted & (inverted + 1)) !== 0) {
    throw new Error(`${formatIPv4(mask)} is not a valid subnet mask: its ones must all come first, as in 255.255.240.0.`);
  }
  return 32 - Math.log2(inverted + 1);
}

function parsePrefix(p: string): number {
  if (p.includes('.')) return prefixFromMask(parseIPv4(p));
  if (!/^\d+$/.test(p) || Number(p) > 32) throw new Error(`"/${p}" is not a prefix length: use a number from 0 to 32, such as /24.`);
  return Number(p);
}

/** "10.0.0.0/24", "10.0.0.0/255.255.255.0" or "10.0.0.0 255.255.255.0". */
export function parseCidr(input: string): { ip: number; prefix: number } {
  const s = input.trim();
  const m = /^([^\s/]+)\s*(?:\/|\s)\s*(\S+)$/.exec(s);
  if (!m) {
    const ip = parseIPv4(s);
    throw new Error(`Add a prefix length, such as ${formatIPv4(ip)}/24, or a mask, such as ${formatIPv4(ip)} 255.255.255.0.`);
  }
  return { ip: parseIPv4(m[1]!), prefix: parsePrefix(m[2]!) };
}

export interface SubnetInfo {
  network: number;
  broadcast: number;
  firstHost: number;
  lastHost: number;
  mask: number;
  wildcard: number;
  /** Every address in the block. */
  total: number;
  /** Addresses a device can use: all but the network and broadcast, except in a /31 or /32. */
  usable: number;
}

export function subnetInfo(ip: number, prefix: number): SubnetInfo {
  const mask = maskFromPrefix(prefix);
  const wildcard = ~mask >>> 0;
  const network = (ip & mask) >>> 0;
  const broadcast = (network | wildcard) >>> 0;
  const total = 2 ** (32 - prefix);
  // RFC 3021: a /31 is a point-to-point link with no network or broadcast address.
  const pointToPoint = prefix >= 31;
  return {
    network,
    broadcast,
    firstHost: pointToPoint ? network : network + 1,
    lastHost: pointToPoint ? broadcast : broadcast - 1,
    mask,
    wildcard,
    total,
    usable: pointToPoint ? total : total - 2,
  };
}

const inBlock = (n: number, base: string, prefix: number) => (n & maskFromPrefix(prefix)) >>> 0 === parseIPv4(base);

/** The special-purpose range an address falls in (RFC 6890 and friends), in plain words. */
export function ipv4Kind(n: number): string {
  if (inBlock(n, '0.0.0.0', 8)) return 'This network (0.0.0.0/8): not usable as a destination';
  if (inBlock(n, '10.0.0.0', 8) || inBlock(n, '172.16.0.0', 12) || inBlock(n, '192.168.0.0', 16)) {
    return 'Private (RFC 1918): used inside home and office networks, not routed on the internet';
  }
  if (inBlock(n, '100.64.0.0', 10)) return 'Carrier-grade NAT (RFC 6598): shared by an internet provider, not public';
  if (inBlock(n, '127.0.0.0', 8)) return 'Loopback: this same computer';
  if (inBlock(n, '169.254.0.0', 16)) return 'Link-local: picked by a device when no DHCP server answered';
  if (inBlock(n, '192.0.2.0', 24) || inBlock(n, '198.51.100.0', 24) || inBlock(n, '203.0.113.0', 24)) {
    return 'Documentation (RFC 5737): for examples, never used on a real network';
  }
  if (inBlock(n, '198.18.0.0', 15)) return 'Benchmarking (RFC 2544): for testing network equipment';
  if (inBlock(n, '224.0.0.0', 4)) return 'Multicast: one sender, many listeners';
  if (n === MAX_IPV4) return 'Limited broadcast: every device on the local network';
  if (inBlock(n, '240.0.0.0', 4)) return 'Reserved (240.0.0.0/4): not used';
  return 'Public: routed on the internet';
}

/** The old class an address would have had before CIDR (1993). Shown for reference only. */
export function ipv4Class(n: number): string {
  const first = n >>> 24;
  if (first < 128) return 'A';
  if (first < 192) return 'B';
  if (first < 224) return 'C';
  if (first < 240) return 'D (multicast)';
  return 'E (reserved)';
}

/** The longest prefix that still gives `count` subnets of a /prefix network. */
export function prefixForCount(prefix: number, count: number): number {
  if (!Number.isInteger(count) || count < 1) throw new Error('Ask for at least 1 subnet.');
  const bits = Math.ceil(Math.log2(count));
  if (prefix + bits > 32) {
    throw new Error(`A /${prefix} can be split into at most ${2 ** (32 - prefix)} subnets, so ${count} will not fit.`);
  }
  return prefix + bits;
}

/** The longest prefix whose block has room for `hosts` devices. */
export function prefixForHosts(hosts: number): number {
  if (!Number.isInteger(hosts) || hosts < 1) throw new Error('Ask for at least 1 host per subnet.');
  if (hosts === 1) return 32;
  if (hosts === 2) return 31;
  const bits = Math.ceil(Math.log2(hosts + 2));
  if (bits > 32) throw new Error(`No IPv4 subnet holds ${hosts} hosts: the most a /0 holds is 4294967294.`);
  return 32 - bits;
}

/** The network addresses of the /newPrefix blocks inside ip/prefix, up to `limit` of them. */
export function splitCidr(ip: number, prefix: number, newPrefix: number, limit = 1024): { subnets: number[]; count: number } {
  if (newPrefix < prefix) throw new Error(`The new prefix must be /${prefix} or longer than /${prefix}, since each piece fits inside it.`);
  if (newPrefix > 32) throw new Error('A prefix cannot be longer than /32.');
  const network = (ip & maskFromPrefix(prefix)) >>> 0;
  const count = 2 ** (newPrefix - prefix);
  const step = 2 ** (32 - newPrefix);
  const subnets: number[] = [];
  for (let i = 0; i < Math.min(count, limit); i += 1) subnets.push(network + i * step);
  return { subnets, count };
}

/**
 * The fewest CIDR blocks that cover start..end exactly. Each step takes the
 * biggest block that starts at `start` (limited by how `start` is aligned) and
 * does not run past `end`.
 */
export function rangeToCidrs(start: number, end: number): { ip: number; prefix: number }[] {
  if (end < start) throw new Error(`The end address ${formatIPv4(end)} comes before the start ${formatIPv4(start)}.`);
  const out: { ip: number; prefix: number }[] = [];
  let cur = start;
  while (cur <= end) {
    let size = 1;
    while (cur % (size * 2) === 0 && cur + size * 2 - 1 <= end && size * 2 <= 2 ** 32) size *= 2;
    out.push({ ip: cur, prefix: 32 - Math.log2(size) });
    cur += size;
  }
  return out;
}

/**
 * Any common way of writing an IPv4 address: dotted, a plain integer, hex
 * (with or without 0x), 32 bits of binary (dotted or not), or an IPv4-mapped
 * IPv6 address.
 */
export function parseAnyIPv4(input: string): number {
  const s = input.trim().toLowerCase();
  if (s === '') throw new Error('Type an IPv4 address in any form, such as 192.168.1.1, 3232235777 or 0xC0A80101.');
  if (s.includes(':')) {
    const v6 = parseIPv6(s);
    if (v6 >> 32n !== 0xffffn) throw new Error(`${input.trim()} is an IPv6 address, not an IPv4-mapped one such as ::ffff:192.168.1.1.`);
    return Number(v6 & 0xffffffffn);
  }
  if (/^[01]{8}(\.[01]{8}){3}$/.test(s) || /^[01]{32}$/.test(s)) return parseInt(s.replace(/\./g, ''), 2);
  if (s.includes('.')) return parseIPv4(s);
  if (/^\d+$/.test(s)) {
    const v = Number(s);
    if (v > MAX_IPV4) throw new Error(`${s} is too big: the largest IPv4 address is 4294967295 (255.255.255.255).`);
    return v;
  }
  if (/^(0x)?[0-9a-f]{1,8}$/.test(s)) return parseInt(s.replace(/^0x/, ''), 16);
  throw new Error(`"${input.trim()}" is not an IPv4 address in any form this tool reads.`);
}

export interface IPv4Forms {
  dotted: string;
  integer: string;
  hex: string;
  dottedHex: string;
  binary: string;
  octal: string;
  mapped: string;
  mappedHex: string;
  reverse: string;
}

export function ipv4Forms(n: number): IPv4Forms {
  const octets = [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
  const hi = (n >>> 16).toString(16);
  const lo = (n & 0xffff).toString(16);
  return {
    dotted: octets.join('.'),
    integer: String(n),
    hex: `0x${n.toString(16).toUpperCase().padStart(8, '0')}`,
    dottedHex: octets.map((o) => o.toString(16).toUpperCase().padStart(2, '0')).join('.'),
    binary: octets.map((o) => o.toString(2).padStart(8, '0')).join('.'),
    octal: octets.map((o) => `0${o.toString(8).padStart(3, '0')}`).join('.'),
    mapped: `::ffff:${octets.join('.')}`,
    mappedHex: `::ffff:${hi}:${lo}`,
    reverse: `${[...octets].reverse().join('.')}.in-addr.arpa`,
  };
}
