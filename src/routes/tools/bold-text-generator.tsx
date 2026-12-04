import ToolHero from '../../components/ToolHero';
import LetterStyleTool from '../../components/LetterStyleTool';
import { Preview } from '../previews/bold-text-generator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/bold-text-generator/copy';

/** Bold Text Generator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('bold-text-generator', copy);
  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="bold-text-generator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <LetterStyleTool
        id="bold-text-generator"
        styles={[
          { id: 'bold', label: 'Serif' },
          { id: 'sans-bold', label: 'Sans' },
          { id: 'bold-italic', label: 'Serif italic' },
          { id: 'sans-bold-italic', label: 'Sans italic' },
        ]}
        pickerLabel="Bold style"
        placeholder="Make this bold"
        outputLabel="Bold text"
      />
      <ToolContent route="bold-text-generator" copy={copy} />
    </main>
  );
}
