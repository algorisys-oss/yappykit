import ToolHero from '../../components/ToolHero';
import UnitConvertTool from '../../components/UnitConvertTool';
import { Preview } from '../previews/area-converter';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/area-converter/copy';

/** Area Converter (English only; see src/catalogue). */
export default function Tool() {
  useSeo('area-converter', copy);
  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="area-converter" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <UnitConvertTool id="area-converter" quantities={['area']} initial="1" />
      <ToolContent route="area-converter" copy={copy} />
    </main>
  );
}
