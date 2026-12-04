import ToolHero from '../../components/ToolHero';
import UnitConvertTool from '../../components/UnitConvertTool';
import { Preview } from '../previews/bytes-converter';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/bytes-converter/copy';

/** Bytes Converter, decimal and binary (English only; see src/catalogue). */
export default function Tool() {
  useSeo('bytes-converter', copy);
  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="bytes-converter" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <UnitConvertTool id="bytes-converter" quantities={['data']} initial="1" />
      <ToolContent route="bytes-converter" copy={copy} />
    </main>
  );
}
