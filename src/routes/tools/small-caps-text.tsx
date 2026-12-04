import ToolHero from '../../components/ToolHero';
import LetterStyleTool from '../../components/LetterStyleTool';
import { Preview } from '../previews/small-caps-text';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/small-caps-text/copy';

/** Small Caps Text (English only; see src/catalogue). */
export default function Tool() {
  useSeo('small-caps-text', copy);
  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="small-caps-text" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <LetterStyleTool
        id="small-caps-text"
        styles={[{ id: 'small-caps', label: 'Small caps' }]}
        placeholder="Small caps"
        outputLabel="Small caps text"
      />
      <ToolContent route="small-caps-text" copy={copy} />
    </main>
  );
}
