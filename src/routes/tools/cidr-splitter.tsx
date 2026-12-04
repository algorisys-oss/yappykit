import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { SegmentedControl } from '../../lib/zen';
import { CidrSplitterPreview } from '../tool-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { formatIPv4, parseCidr, prefixForCount, prefixForHosts, splitCidr, subnetInfo } from '@core/network/ipv4';
import copy from '../../catalogue/cidr-splitter/copy';

type By = 'count' | 'hosts' | 'prefix';

const LIMIT = 256;
const count = (n: number) => n.toLocaleString('en');

const ASK: Record<By, { label: string; hint: string }> = {
  count: { label: 'How many subnets', hint: 'Rounded up to the next power of two, since subnets come in halves.' },
  hosts: { label: 'Devices in each subnet', hint: 'The smallest subnet that holds this many, plus its network and broadcast addresses.' },
  prefix: { label: 'Prefix length of each subnet', hint: 'For example 26 for /26 pieces.' },
};

function wholeNumber(s: string, what: string): number {
  const t = s.trim().replace(/^\//, '');
  if (!/^\d+$/.test(t)) throw new Error(`${what} must be a whole number, such as 4.`);
  return Number(t);
}

/** Subnet Splitter (English only; see src/catalogue). */
export default function Tool() {
  useSeo('cidr-splitter', copy);
  const [network, setNetwork] = createSignal('10.0.0.0/16');
  const [by, setBy] = createSignal<By>('count');
  const [amount, setAmount] = createSignal('4');

  function compute(): CalcSection[] | null {
    if (network().trim() === '' || amount().trim() === '') return null;
    const { ip, prefix } = parseCidr(network());
    const n = wholeNumber(amount(), ASK[by()].label);
    const target =
      by() === 'count' ? prefixForCount(prefix, n) : by() === 'hosts' ? prefixForHosts(n) : n;
    if (target > 32) throw new Error('A prefix cannot be longer than /32.');
    if (target < prefix) {
      throw new Error(
        by() === 'hosts'
          ? `${count(n)} devices need a /${target}, which is bigger than the whole /${prefix} network.`
          : `/${target} is bigger than the /${prefix} you are splitting. Pick a prefix of /${prefix} or more.`,
      );
    }
    const { subnets, count: total } = splitCidr(ip, prefix, target, LIMIT);
    const each = subnetInfo(subnets[0]!, target);
    return [
      {
        title: `${formatIPv4(subnetInfo(ip, prefix).network)}/${prefix} split into /${target}`,
        rows: [
          { label: 'Each subnet', value: `/${target} (${formatIPv4(each.mask)})` },
          { label: 'Number of subnets', value: count(total) },
          { label: 'Addresses in each', value: count(each.total) },
          { label: 'Usable hosts in each', value: count(each.usable) },
        ],
      },
      {
        title: 'Subnets',
        rows: subnets.map((net, i) => {
          const s = subnetInfo(net, target);
          return {
            label: `Subnet ${i + 1}`,
            value: `${formatIPv4(net)}/${target}`,
            hint: `Hosts ${formatIPv4(s.firstHost)} to ${formatIPv4(s.lastHost)}`,
          };
        }),
        note: total > LIMIT ? `Showing the first ${LIMIT} of ${count(total)}. The rest follow the same step.` : undefined,
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="cidr-splitter" preview={CidrSplitterPreview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="split" compute={compute} empty="Type a network and how to split it.">
        <CalcField id="split-network" label="Network to split" value={network()} onInput={setNetwork} placeholder="10.0.0.0/16" />
        <SegmentedControl
          aria-label="Split by"
          options={[
            { value: 'count', label: 'Number of subnets' },
            { value: 'hosts', label: 'Devices in each' },
            { value: 'prefix', label: 'Prefix length' },
          ]}
          value={by()}
          onChange={setBy}
        />
        <CalcField
          id="split-amount"
          label={ASK[by()].label}
          value={amount()}
          onInput={setAmount}
          inputMode="numeric"
          hint={ASK[by()].hint}
        />
      </CalcTool>
      <ToolContent route="cidr-splitter" copy={copy} />
    </main>
  );
}
