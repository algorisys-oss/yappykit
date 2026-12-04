import { describe, it, expect } from 'vitest';
import { compressIPv6, expandIPv6, ipv6Kind, ipv6Prefix, parseIPv6, parseIPv6Input, reverseIPv6 } from './ipv6';

const roundTrip = (s: string) => compressIPv6(parseIPv6(s));

describe('reading an IPv6 address', () => {
  it('reads the full form and every shortening of it', () => {
    expect(parseIPv6('2001:0db8:0000:0000:0000:0000:0000:0001')).toBe(parseIPv6('2001:db8::1'));
    expect(parseIPv6('::')).toBe(0n);
    expect(parseIPv6('::1')).toBe(1n);
    expect(parseIPv6('1::')).toBe(1n << 112n);
    expect(parseIPv6('::ffff:192.0.2.1')).toBe((0xffffn << 32n) | 0xc0000201n);
  });

  it('names what is wrong', () => {
    expect(() => parseIPv6('')).toThrow(/Type an IPv6 address/);
    expect(() => parseIPv6('2001:db8::1::2')).toThrow(/"::" can appear only once/);
    expect(() => parseIPv6('2001:db8:12345::1')).toThrow(/"12345".*four hex digits/);
    expect(() => parseIPv6('2001:db8:g::1')).toThrow(/"g"/);
    expect(() => parseIPv6('1:2:3:4:5:6:7:8:9')).toThrow(/eight groups/);
    expect(() => parseIPv6('1:2:3')).toThrow(/eight groups/);
    expect(() => parseIPv6('1:2:3:4:5:6:7::8')).toThrow(/eight groups/);
  });

  it('takes a zone, brackets and a prefix length off a pasted address', () => {
    expect(parseIPv6Input('fe80::1%eth0')).toEqual({ value: parseIPv6('fe80::1'), zone: 'eth0', prefix: null });
    expect(parseIPv6Input('[2001:db8::1]')).toEqual({ value: parseIPv6('2001:db8::1'), zone: '', prefix: null });
    expect(parseIPv6Input('2001:db8::/32')).toEqual({ value: parseIPv6('2001:db8::'), zone: '', prefix: 32 });
    expect(() => parseIPv6Input('2001:db8::/129')).toThrow(/0 to 128/);
  });
});

describe('writing an IPv6 address', () => {
  it('expands to eight groups of four digits', () => {
    expect(expandIPv6(parseIPv6('2001:db8::1'))).toBe('2001:0db8:0000:0000:0000:0000:0000:0001');
  });

  it('compresses the RFC 5952 way', () => {
    expect(roundTrip('2001:0DB8:0000:0000:0000:FF00:0042:8329')).toBe('2001:db8::ff00:42:8329');
    // Two runs of the same length: the first one is shortened.
    expect(roundTrip('2001:db8:0:0:1:0:0:1')).toBe('2001:db8::1:0:0:1');
    // The longest run wins even when it comes second.
    expect(roundTrip('2001:0:0:1:0:0:0:1')).toBe('2001:0:0:1::1');
    // A single zero group is never shortened to "::".
    expect(roundTrip('2001:db8:0:1:1:1:1:1')).toBe('2001:db8:0:1:1:1:1:1');
    expect(roundTrip('0:0:0:0:0:0:0:0')).toBe('::');
    expect(roundTrip('0:0:0:0:0:0:0:1')).toBe('::1');
    expect(roundTrip('fe80:0:0:0:0:0:0:0')).toBe('fe80::');
  });

  it('keeps the dotted tail on an IPv4-mapped address', () => {
    expect(roundTrip('0:0:0:0:0:ffff:c000:0201')).toBe('::ffff:192.0.2.1');
  });

  it('writes the reverse DNS name, one nibble per label', () => {
    expect(reverseIPv6(parseIPv6('2001:db8::1'))).toBe(
      '1.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.8.b.d.0.1.0.0.2.ip6.arpa',
    );
  });
});

describe('an IPv6 prefix', () => {
  it('works out a /64', () => {
    const p = ipv6Prefix(parseIPv6('2001:db8:abcd:12:34::9'), 64);
    expect(compressIPv6(p.network)).toBe('2001:db8:abcd:12::');
    expect(compressIPv6(p.last)).toBe('2001:db8:abcd:12:ffff:ffff:ffff:ffff');
    expect(p.total).toBe(18446744073709551616n);
    expect(p.subnets64).toBe(1n);
  });

  it('counts the /64 networks in a bigger prefix, and none in a smaller one', () => {
    expect(ipv6Prefix(0n, 48).subnets64).toBe(65536n);
    expect(ipv6Prefix(0n, 0).total).toBe(1n << 128n);
    expect(ipv6Prefix(0n, 112).subnets64).toBe(0n);
  });
});

describe('what kind of IPv6 address it is', () => {
  it('knows the special ranges', () => {
    expect(ipv6Kind(parseIPv6('::'))).toMatch(/Unspecified/);
    expect(ipv6Kind(parseIPv6('::1'))).toMatch(/Loopback/);
    expect(ipv6Kind(parseIPv6('fe80::1'))).toMatch(/Link-local/);
    expect(ipv6Kind(parseIPv6('fd12:3456::1'))).toMatch(/Unique local/);
    expect(ipv6Kind(parseIPv6('ff02::1'))).toMatch(/Multicast/);
    expect(ipv6Kind(parseIPv6('2001:db8::1'))).toMatch(/Documentation/);
    expect(ipv6Kind(parseIPv6('::ffff:1.2.3.4'))).toMatch(/IPv4-mapped/);
    expect(ipv6Kind(parseIPv6('2606:4700::1111'))).toMatch(/Global unicast/);
  });
});
