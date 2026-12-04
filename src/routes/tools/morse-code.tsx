import ToolHero from '../../components/ToolHero';
import TextTool from '../../components/TextTool';
import { MorseCodePreview } from '../text-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { decodeMorse, encodeMorse } from '@core/text/morse';
import copy from '../../catalogue/morse-code/copy';

/** Morse Code Translator, both ways (English only; see src/catalogue). */
export default function Tool() {
  useSeo('morse-code', copy);

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="morse-code" preview={MorseCodePreview}>
        {copy.heroNote}
      </ToolHero>
      <TextTool id="morse-code" plainLabel="Text" codedLabel="Morse code" encode={encodeMorse} decode={decodeMorse} />
      <ToolContent route="morse-code" copy={copy} />
    </main>
  );
}
