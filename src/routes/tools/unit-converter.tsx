import ToolHero from '../../components/ToolHero';
import UnitConvertTool from '../../components/UnitConvertTool';
import { Preview } from '../previews/unit-converter';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/unit-converter/copy';
import { QUANTITIES } from '@core/units/units';

const KINDS = QUANTITIES.map((q) => q.id);

/** Unit Converter, every kind on one page (English only; see src/catalogue). */
export default function Tool() {
  useSeo('unit-converter', copy);
  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="unit-converter" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <UnitConvertTool id="unit-converter" quantities={KINDS} initial="1" />
      <ToolContent route="unit-converter" copy={copy} />
    </main>
  );
}
