import ToolHero from '../../components/ToolHero';
import UnitConvertTool from '../../components/UnitConvertTool';
import { Preview } from '../previews/weight-converter';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/weight-converter/copy';

/** Weight Converter (English only; see src/catalogue). */
export default function Tool() {
  useSeo('weight-converter', copy);
  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="weight-converter" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <UnitConvertTool id="weight-converter" quantities={['mass']} initial="1" />
      <ToolContent route="weight-converter" copy={copy} />
    </main>
  );
}
