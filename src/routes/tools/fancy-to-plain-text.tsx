import ToolHero from '../../components/ToolHero';
import TransformTool from '../../components/TransformTool';
import { Preview } from '../previews/fancy-to-plain-text';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { toPlainLetters } from '@core/text/capped';
import copy from '../../catalogue/fancy-to-plain-text/copy';

/** Fancy Text to Plain Text (English only; see src/catalogue). */
export default function Tool() {
  useSeo('fancy-to-plain-text', copy);
  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="fancy-to-plain-text" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <TransformTool
        id="fancy-to-plain-text"
        inputLabel="Fancy text"
        outputLabel="Plain text"
        placeholder="𝓗𝓮𝓵𝓵𝓸 𝐰𝐨𝐫𝐥𝐝"
        mono={false}
        transform={toPlainLetters}
      />
      <ToolContent route="fancy-to-plain-text" copy={copy} />
    </main>
  );
}
