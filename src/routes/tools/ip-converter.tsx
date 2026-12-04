import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { IpConverterPreview } from '../tool-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { ipv4Forms, ipv4Kind, parseAnyIPv4 } from '@core/network/ipv4';
import copy from '../../catalogue/ip-converter/copy';

/** IP Address Converter (English only; see src/catalogue). */
export default function Tool() {
  useSeo('ip-converter', copy);
  const [input, setInput] = createSignal('192.168.1.1');

  function compute(): CalcSection[] | null {
    if (input().trim() === '') return null;
    const n = parseAnyIPv4(input());
    const f = ipv4Forms(n);
    return [
      {
        title: f.dotted,
        rows: [
          { label: 'Dotted decimal', value: f.dotted },
          { label: 'Integer', value: f.integer, hint: 'How databases and some logs store it: a 32-bit unsigned number.' },
          { label: 'Hex', value: f.hex },
          { label: 'Dotted hex', value: f.dottedHex },
          { label: 'Binary', value: f.binary },
          { label: 'Dotted octal', value: f.octal, hint: 'Each part with a leading 0, the way C and ping read it. Easy to type by accident.' },
          { label: 'IPv4-mapped IPv6', value: f.mapped },
          { label: 'IPv4-mapped IPv6 (hex)', value: f.mappedHex },
          { label: 'Reverse DNS name', value: f.reverse },
          { label: 'Address type', value: ipv4Kind(n) },
        ],
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="ip-converter" preview={IpConverterPreview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="ipconv" compute={compute} empty="Type an IPv4 address in any form.">
        <CalcField
          id="ipconv-input"
          label="IPv4 address, in any form"
          value={input()}
          onInput={setInput}
          placeholder="192.168.1.1"
          hint="Dotted (192.168.1.1), integer (3232235777), hex (0xC0A80101), binary, or ::ffff:192.168.1.1"
        />
      </CalcTool>
      <ToolContent route="ip-converter" copy={copy} />
    </main>
  );
}
