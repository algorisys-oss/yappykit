import ToolHero from '../../components/ToolHero';
import LetterStyleTool from '../../components/LetterStyleTool';
import { Preview } from '../previews/bubble-text';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/bubble-text/copy';

/** Bubble Text (English only; see src/catalogue). */
export default function Tool() {
  useSeo('bubble-text', copy);
  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="bubble-text" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <LetterStyleTool
        id="bubble-text"
        styles={[
          { id: 'circled', label: 'Circles' },
          { id: 'circled-negative', label: 'Filled circles' },
          { id: 'squared', label: 'Squares' },
          { id: 'squared-negative', label: 'Filled squares' },
        ]}
        pickerLabel="Bubble style"
        placeholder="Bubble letters"
        outputLabel="Bubble text"
      />
      <ToolContent route="bubble-text" copy={copy} />
    </main>
  );
}
