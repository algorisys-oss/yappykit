import ToolHero from '../../components/ToolHero';
import LetterStyleTool from '../../components/LetterStyleTool';
import { Preview } from '../previews/cursive-text-generator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/cursive-text-generator/copy';

/** Cursive Text Generator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('cursive-text-generator', copy);
  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="cursive-text-generator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <LetterStyleTool
        id="cursive-text-generator"
        styles={[
          { id: 'script', label: 'Script' },
          { id: 'bold-script', label: 'Bold script' },
        ]}
        pickerLabel="Cursive style"
        placeholder="Write this in cursive"
        outputLabel="Cursive text"
      />
      <ToolContent route="cursive-text-generator" copy={copy} />
    </main>
  );
}
