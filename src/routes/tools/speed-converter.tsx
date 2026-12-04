import ToolHero from '../../components/ToolHero';
import UnitConvertTool from '../../components/UnitConvertTool';
import { Preview } from '../previews/speed-converter';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/speed-converter/copy';

/** Speed Converter (English only; see src/catalogue). */
export default function Tool() {
  useSeo('speed-converter', copy);
  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="speed-converter" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <UnitConvertTool id="speed-converter" quantities={['speed']} initial="100" />
      <ToolContent route="speed-converter" copy={copy} />
    </main>
  );
}
