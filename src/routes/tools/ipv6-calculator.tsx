import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { Ipv6CalculatorPreview } from '../tool-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { compressIPv6, expandIPv6, ipv6Kind, ipv6Prefix, parseIPv6Input, reverseIPv6 } from '@core/network/ipv6';
import copy from '../../catalogue/ipv6-calculator/copy';

const big = (n: bigint) => n.toLocaleString('en');

/** IPv6 Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('ipv6-calculator', copy);
  const [input, setInput] = createSignal('2001:0db8:abcd:0012:0000:0000:0000:0001/64');

  function compute(): CalcSection[] | null {
    if (input().trim() === '') return null;
    const { value, zone, prefix } = parseIPv6Input(input());
    const sections: CalcSection[] = [
      {
        title: 'Address',
        rows: [
          { label: 'Compressed', value: compressIPv6(value), hint: 'The RFC 5952 form: lower case, the longest run of zeros as ::' },
          { label: 'Expanded', value: expandIPv6(value) },
          { label: 'Address type', value: ipv6Kind(value) },
          ...(zone ? [{ label: 'Zone', value: zone, hint: 'Which network interface a link-local address belongs to. Not part of the address itself.' }] : []),
          { label: 'Reverse DNS name', value: reverseIPv6(value) },
        ],
      },
    ];
    if (prefix !== null) {
      const p = ipv6Prefix(value, prefix);
      sections.push({
        title: `Prefix /${prefix}`,
        rows: [
          { label: 'Network', value: `${compressIPv6(p.network)}/${prefix}` },
          { label: 'First address', value: compressIPv6(p.network) },
          { label: 'Last address', value: compressIPv6(p.last) },
          { label: 'Addresses', value: big(p.total) },
          {
            label: '/64 networks inside',
            value: p.subnets64 === 0n ? 'None: smaller than one /64' : big(p.subnets64),
            hint: 'A /64 is the standard size of one LAN, so this is how many separate networks the prefix holds.',
          },
          { label: 'Network expanded', value: expandIPv6(p.network) },
        ],
      });
    }
    return sections;
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="ipv6-calculator" preview={Ipv6CalculatorPreview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="ipv6" compute={compute} empty="Type an IPv6 address, with a /prefix if you want the network worked out.">
        <CalcField
          id="ipv6-input"
          label="IPv6 address"
          value={input()}
          onInput={setInput}
          placeholder="2001:db8::1/64"
          hint="Add /64 or another prefix length to see the network. A %zone and [brackets] are fine."
        />
      </CalcTool>
      <ToolContent route="ipv6-calculator" copy={copy} />
    </main>
  );
}
