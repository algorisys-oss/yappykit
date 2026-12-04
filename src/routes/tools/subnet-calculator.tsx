import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { SubnetCalculatorPreview } from '../tool-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { formatIPv4, ipv4Class, ipv4Forms, ipv4Kind, parseCidr, subnetInfo } from '@core/network/ipv4';
import copy from '../../catalogue/subnet-calculator/copy';

const count = (n: number) => n.toLocaleString('en');

/** Subnet / CIDR Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('subnet-calculator', copy);
  const [input, setInput] = createSignal('192.168.1.10/24');

  function compute(): CalcSection[] | null {
    if (input().trim() === '') return null;
    const { ip, prefix } = parseCidr(input());
    const s = subnetInfo(ip, prefix);
    return [
      {
        title: `${formatIPv4(s.network)}/${prefix}`,
        rows: [
          { label: 'Network address', value: formatIPv4(s.network) },
          { label: 'Broadcast address', value: prefix >= 31 ? 'None' : formatIPv4(s.broadcast), hint: prefix >= 31 ? 'A /31 or /32 has no broadcast address.' : undefined },
          { label: 'First usable host', value: formatIPv4(s.firstHost) },
          { label: 'Last usable host', value: formatIPv4(s.lastHost) },
          { label: 'Usable hosts', value: count(s.usable), hint: prefix < 31 ? 'Every address except the network and broadcast addresses.' : 'RFC 3021: a /31 point-to-point link uses both addresses.' },
          { label: 'Total addresses', value: count(s.total) },
          { label: 'Subnet mask', value: formatIPv4(s.mask) },
          { label: 'Wildcard mask', value: formatIPv4(s.wildcard), hint: 'The mask turned inside out, as Cisco ACLs and OSPF want it.' },
          { label: 'CIDR notation', value: `${formatIPv4(s.network)}/${prefix}` },
          { label: 'Mask in binary', value: ipv4Forms(s.mask).binary },
        ],
      },
      {
        title: 'The address you typed',
        rows: [
          { label: 'Address', value: formatIPv4(ip) },
          { label: 'In binary', value: ipv4Forms(ip).binary },
          { label: 'Address type', value: ipv4Kind(ip) },
          { label: 'Old class', value: ipv4Class(ip), hint: 'Classes stopped deciding network size in 1993. Shown for old textbooks.' },
        ],
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="subnet-calculator" preview={SubnetCalculatorPreview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="subnet" compute={compute} empty="Type an address and a prefix, such as 10.0.0.0/8.">
        <CalcField
          id="subnet-input"
          label="IP address and prefix"
          value={input()}
          onInput={setInput}
          placeholder="192.168.1.10/24"
          hint="A prefix such as /24, or a mask: 192.168.1.10 255.255.255.0"
        />
      </CalcTool>
      <ToolContent route="subnet-calculator" copy={copy} />
    </main>
  );
}
