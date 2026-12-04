import ToolHero from '../../components/ToolHero';
import UnitConvertTool from '../../components/UnitConvertTool';
import { Preview } from '../previews/volume-converter';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/volume-converter/copy';

/** Volume Converter (English only; see src/catalogue). */
export default function Tool() {
  useSeo('volume-converter', copy);
  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="volume-converter" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <UnitConvertTool id="volume-converter" quantities={['volume']} initial="1" />
      <ToolContent route="volume-converter" copy={copy} />
    </main>
  );
}
