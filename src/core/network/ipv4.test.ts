import { describe, it, expect } from 'vitest';
import {
  formatIPv4,
  ipv4Kind,
  parseAnyIPv4,
  parseCidr,
  parseIPv4,
  prefixForCount,
  prefixForHosts,
  prefixFromMask,
  rangeToCidrs,
  splitCidr,
  subnetInfo,
  ipv4Forms,
} from './ipv4';

describe('reading an IPv4 address', () => {
  it('reads a dotted quad as one 32-bit number', () => {
    expect(parseIPv4('192.168.1.1')).toBe(3232235777);
    expect(parseIPv4('0.0.0.0')).toBe(0);
    expect(parseIPv4('255.255.255.255')).toBe(4294967295);
    expect(parseIPv4('  10.0.0.1 ')).toBe(167772161);
  });

  it('writes it back', () => {
    expect(formatIPv4(3232235777)).toBe('192.168.1.1');
    expect(formatIPv4(4294967295)).toBe('255.255.255.255');
  });

  it('names what is wrong with a bad address', () => {
    expect(() => parseIPv4('')).toThrow(/Type an IPv4 address/);
    expect(() => parseIPv4('192.168.1')).toThrow(/four numbers/);
    expect(() => parseIPv4('192.168.1.256')).toThrow(/"256".*0 to 255/);
    expect(() => parseIPv4('192.168.x.1')).toThrow(/"x"/);
    // Some tools read a leading zero as octal, so 010 is 8 to them and 10 to others.
    expect(() => parseIPv4('192.168.010.1')).toThrow(/leading zero/);
  });
});

describe('reading a CIDR block', () => {
  it('takes a prefix length', () => {
    expect(parseCidr('192.168.1.10/24')).toEqual({ ip: parseIPv4('192.168.1.10'), prefix: 24 });
  });

  it('takes a subnet mask after a slash or a space', () => {
    expect(parseCidr('192.168.1.10/255.255.255.0').prefix).toBe(24);
    expect(parseCidr('192.168.1.10 255.255.240.0').prefix).toBe(20);
  });

  it('asks for a prefix when there is none, and rejects one out of range', () => {
    expect(() => parseCidr('192.168.1.10')).toThrow(/Add a prefix/);
    expect(() => parseCidr('10.0.0.0/33')).toThrow(/0 to 32/);
  });

  it('rejects a mask whose ones are not all on the left', () => {
    expect(prefixFromMask(parseIPv4('255.255.255.0'))).toBe(24);
    expect(prefixFromMask(0)).toBe(0);
    expect(() => prefixFromMask(parseIPv4('255.0.255.0'))).toThrow(/not a valid subnet mask/);
  });
});

describe('a subnet', () => {
  it('works out a /24 by hand', () => {
    const s = subnetInfo(parseIPv4('192.168.1.10'), 24);
    expect(formatIPv4(s.network)).toBe('192.168.1.0');
    expect(formatIPv4(s.broadcast)).toBe('192.168.1.255');
    expect(formatIPv4(s.firstHost)).toBe('192.168.1.1');
    expect(formatIPv4(s.lastHost)).toBe('192.168.1.254');
    expect(formatIPv4(s.mask)).toBe('255.255.255.0');
    expect(formatIPv4(s.wildcard)).toBe('0.0.0.255');
    expect(s.total).toBe(256);
    expect(s.usable).toBe(254);
  });

  it('works out a /20 that does not fall on an octet', () => {
    const s = subnetInfo(parseIPv4('172.16.5.4'), 20);
    expect(formatIPv4(s.network)).toBe('172.16.0.0');
    expect(formatIPv4(s.broadcast)).toBe('172.16.15.255');
    expect(formatIPv4(s.mask)).toBe('255.255.240.0');
    expect(s.total).toBe(4096);
    expect(s.usable).toBe(4094);
  });

  it('treats /31 as two usable addresses (RFC 3021) and /32 as one', () => {
    const p2p = subnetInfo(parseIPv4('10.0.0.1'), 31);
    expect([formatIPv4(p2p.firstHost), formatIPv4(p2p.lastHost), p2p.usable]).toEqual(['10.0.0.0', '10.0.0.1', 2]);
    const host = subnetInfo(parseIPv4('10.0.0.7'), 32);
    expect([formatIPv4(host.firstHost), formatIPv4(host.lastHost), host.usable, host.total]).toEqual(['10.0.0.7', '10.0.0.7', 1, 1]);
  });

  it('covers the whole address space at /0', () => {
    const all = subnetInfo(parseIPv4('8.8.8.8'), 0);
    expect(formatIPv4(all.network)).toBe('0.0.0.0');
    expect(formatIPv4(all.broadcast)).toBe('255.255.255.255');
    expect(all.total).toBe(4294967296);
  });
});

describe('what kind of address it is', () => {
  it('knows the special ranges', () => {
    expect(ipv4Kind(parseIPv4('10.1.2.3'))).toMatch(/Private/);
    expect(ipv4Kind(parseIPv4('172.31.255.255'))).toMatch(/Private/);
    expect(ipv4Kind(parseIPv4('172.32.0.0'))).toMatch(/Public/);
    expect(ipv4Kind(parseIPv4('192.168.0.1'))).toMatch(/Private/);
    expect(ipv4Kind(parseIPv4('127.0.0.1'))).toMatch(/Loopback/);
    expect(ipv4Kind(parseIPv4('169.254.10.10'))).toMatch(/Link-local/);
    expect(ipv4Kind(parseIPv4('100.64.0.1'))).toMatch(/Carrier-grade NAT/);
    expect(ipv4Kind(parseIPv4('224.0.0.251'))).toMatch(/Multicast/);
    expect(ipv4Kind(parseIPv4('203.0.113.5'))).toMatch(/Documentation/);
    expect(ipv4Kind(parseIPv4('8.8.8.8'))).toMatch(/Public/);
  });
});

describe('splitting a network', () => {
  it('picks the prefix for a number of subnets or of hosts', () => {
    expect(prefixForCount(24, 4)).toBe(26);
    expect(prefixForCount(24, 5)).toBe(27);
    expect(prefixForCount(24, 1)).toBe(24);
    expect(() => prefixForCount(30, 8)).toThrow(/at most 4/);
    expect(prefixForHosts(50)).toBe(26);
    expect(prefixForHosts(62)).toBe(26);
    expect(prefixForHosts(63)).toBe(25);
    expect(prefixForHosts(2)).toBe(31);
    expect(prefixForHosts(1)).toBe(32);
  });

  it('splits a /24 into four /26s, starting from the network address', () => {
    const { subnets, count } = splitCidr(parseIPv4('192.168.0.77'), 24, 26);
    expect(count).toBe(4);
    expect(subnets.map((n) => formatIPv4(n))).toEqual(['192.168.0.0', '192.168.0.64', '192.168.0.128', '192.168.0.192']);
  });

  it('lists at most the limit, but counts them all', () => {
    const { subnets, count } = splitCidr(parseIPv4('10.0.0.0'), 8, 24, 256);
    expect(count).toBe(65536);
    expect(subnets).toHaveLength(256);
    expect(formatIPv4(subnets[255]!)).toBe('10.0.255.0');
  });

  it('refuses to split into bigger pieces', () => {
    expect(() => splitCidr(parseIPv4('10.0.0.0'), 24, 16)).toThrow(/longer than \/24/);
  });
});

describe('a range as CIDR blocks', () => {
  it('finds the fewest blocks that cover it exactly', () => {
    const blocks = rangeToCidrs(parseIPv4('192.168.1.10'), parseIPv4('192.168.1.20'));
    expect(blocks.map((b) => `${formatIPv4(b.ip)}/${b.prefix}`)).toEqual([
      '192.168.1.10/31',
      '192.168.1.12/30',
      '192.168.1.16/30',
      '192.168.1.20/32',
    ]);
  });

  it('gives one block for an aligned range, and /0 for everything', () => {
    expect(rangeToCidrs(parseIPv4('10.0.0.0'), parseIPv4('10.0.0.255'))).toEqual([{ ip: parseIPv4('10.0.0.0'), prefix: 24 }]);
    expect(rangeToCidrs(0, 4294967295)).toEqual([{ ip: 0, prefix: 0 }]);
    expect(rangeToCidrs(5, 5)).toEqual([{ ip: 5, prefix: 32 }]);
  });

  it('says so when the range runs backwards', () => {
    expect(() => rangeToCidrs(parseIPv4('10.0.0.9'), parseIPv4('10.0.0.1'))).toThrow(/before the start/);
  });
});

describe('an address in every notation', () => {
  it('reads a dotted quad, an integer, hex, binary and an IPv4-mapped IPv6 address', () => {
    const n = 3232235777;
    expect(parseAnyIPv4('192.168.1.1')).toBe(n);
    expect(parseAnyIPv4('3232235777')).toBe(n);
    expect(parseAnyIPv4('0xC0A80101')).toBe(n);
    expect(parseAnyIPv4('c0a80101')).toBe(n);
    expect(parseAnyIPv4('11000000.10101000.00000001.00000001')).toBe(n);
    expect(parseAnyIPv4('11000000101010000000000100000001')).toBe(n);
    expect(parseAnyIPv4('::ffff:192.168.1.1')).toBe(n);
    expect(parseAnyIPv4('::ffff:c0a8:101')).toBe(n);
  });

  it('says why a number is out of range', () => {
    expect(() => parseAnyIPv4('4294967296')).toThrow(/largest IPv4 address is 4294967295/);
    expect(() => parseAnyIPv4('hello')).toThrow(/not an IPv4 address/);
  });

  it('writes every form', () => {
    expect(ipv4Forms(3232235777)).toEqual({
      dotted: '192.168.1.1',
      integer: '3232235777',
      hex: '0xC0A80101',
      dottedHex: 'C0.A8.01.01',
      binary: '11000000.10101000.00000001.00000001',
      octal: '0300.0250.0001.0001',
      mapped: '::ffff:192.168.1.1',
      mappedHex: '::ffff:c0a8:101',
      reverse: '1.1.168.192.in-addr.arpa',
    });
  });
});
