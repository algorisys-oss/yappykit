import { createSignal } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import TransformTool, { sizeNote } from '../../components/TransformTool';
import { XmlFormatterPreview } from '../format-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { formatXml, minifyXml, validateXml } from '@core/format/xml';
import { FormatError } from '@core/format/format-error';
import copy from '../../catalogue/xml-formatter/copy';

type Mode = 'indent' | 'compact';

/**
 * XML Formatter (English only; see src/catalogue). The browser's parser checks
 * the XML first: indenting broken XML would hide the error inside a layout
 * that looks right, so it says where the XML breaks instead.
 */
export default function Tool() {
  useSeo('xml-formatter', copy);
  const [mode, setMode] = createSignal<Mode>('indent');

  function transform(xml: string): string {
    const check = validateXml(xml);
    if (!check.ok) throw new FormatError(check.message, check.line, check.column);
    return mode() === 'indent' ? formatXml(xml) : minifyXml(xml);
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="xml-formatter" preview={XmlFormatterPreview}>
        {copy.heroNote}
      </ToolHero>
      <TransformTool
        id="xml-formatter"
        inputLabel="Your XML"
        outputLabel={mode() === 'indent' ? 'Formatted XML' : 'Compact XML'}
        placeholder='<order id="7"><item>Tea</item></order>'
        transform={transform}
        note={mode() === 'compact' ? sizeNote : undefined}
        extension="xml"
        options={
          <div class="flex flex-wrap items-center gap-3">
            <span class="text-sm font-medium">Make it</span>
            <SegmentedControl
              aria-label="Make it"
              options={[
                { value: 'indent', label: 'Easy to read' },
                { value: 'compact', label: 'One line' },
              ]}
              value={mode()}
              onChange={setMode}
            />
          </div>
        }
      />
      <ToolContent route="xml-formatter" copy={copy} />
    </main>
  );
}
