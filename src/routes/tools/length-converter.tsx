import ToolHero from '../../components/ToolHero';
import UnitConvertTool from '../../components/UnitConvertTool';
import { Preview } from '../previews/length-converter';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/length-converter/copy';

/** Length Converter (English only; see src/catalogue). */
export default function Tool() {
  useSeo('length-converter', copy);
  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="length-converter" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <UnitConvertTool id="length-converter" quantities={['length']} initial="1" />
      <ToolContent route="length-converter" copy={copy} />
    </main>
  );
}
