import ToolHero from '../../components/ToolHero';
import LetterStyleTool from '../../components/LetterStyleTool';
import { Preview } from '../previews/italic-text-generator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/italic-text-generator/copy';

/** Italic Text Generator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('italic-text-generator', copy);
  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="italic-text-generator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <LetterStyleTool
        id="italic-text-generator"
        styles={[
          { id: 'italic', label: 'Serif' },
          { id: 'sans-italic', label: 'Sans' },
          { id: 'bold-italic', label: 'Bold serif' },
          { id: 'sans-bold-italic', label: 'Bold sans' },
        ]}
        pickerLabel="Italic style"
        placeholder="Make this italic"
        outputLabel="Italic text"
      />
      <ToolContent route="italic-text-generator" copy={copy} />
    </main>
  );
}
