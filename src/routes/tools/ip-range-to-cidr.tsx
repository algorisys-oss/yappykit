import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { IpRangeToCidrPreview } from '../tool-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { formatIPv4, parseIPv4, rangeToCidrs, subnetInfo } from '@core/network/ipv4';
import copy from '../../catalogue/ip-range-to-cidr/copy';

/** IP Range to CIDR (English only; see src/catalogue). */
export default function Tool() {
  useSeo('ip-range-to-cidr', copy);
  const [start, setStart] = createSignal('192.168.1.10');
  const [end, setEnd] = createSignal('192.168.1.20');

  function compute(): CalcSection[] | null {
    if (start().trim() === '' || end().trim() === '') return null;
    const a = parseIPv4(start());
    const b = parseIPv4(end());
    const blocks = rangeToCidrs(a, b);
    const cidrs = blocks.map((x) => `${formatIPv4(x.ip)}/${x.prefix}`);
    return [
      {
        title: `${blocks.length} ${blocks.length === 1 ? 'block covers' : 'blocks cover'} ${(b - a + 1).toLocaleString('en')} addresses`,
        rows: blocks.map((x, i) => {
          const s = subnetInfo(x.ip, x.prefix);
          return {
            label: `Block ${i + 1}`,
            value: cidrs[i]!,
            hint: `${formatIPv4(s.network)} to ${formatIPv4(s.broadcast)} (${s.total.toLocaleString('en')} addresses)`,
          };
        }),
      },
      {
        title: 'All together',
        rows: [
          { label: 'One per line', value: cidrs.join('\n') },
          { label: 'Comma-separated', value: cidrs.join(', ') },
        ],
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="ip-range-to-cidr" preview={IpRangeToCidrPreview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="range" compute={compute} empty="Type the first and last address of the range.">
        <div class="grid gap-4 sm:grid-cols-2">
          <CalcField id="range-start" label="First address" value={start()} onInput={setStart} placeholder="192.168.1.10" />
          <CalcField id="range-end" label="Last address" value={end()} onInput={setEnd} placeholder="192.168.1.20" />
        </div>
      </CalcTool>
      <ToolContent route="ip-range-to-cidr" copy={copy} />
    </main>
  );
}
