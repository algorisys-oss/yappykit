import ToolHero from '../../components/ToolHero';
import LetterStyleTool from '../../components/LetterStyleTool';
import { Preview } from '../previews/strikethrough-text';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/strikethrough-text/copy';

/** Strikethrough Text (English only; see src/catalogue). */
export default function Tool() {
  useSeo('strikethrough-text', copy);
  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="strikethrough-text" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <LetterStyleTool
        id="strikethrough-text"
        styles={[
          { id: 'strike', label: 'Strike' },
          { id: 'slash', label: 'Slash' },
          { id: 'underline', label: 'Underline' },
          { id: 'double-underline', label: 'Double underline' },
        ]}
        pickerLabel="Line style"
        placeholder="Cross this out"
        outputLabel="Styled text"
      />
      <ToolContent route="strikethrough-text" copy={copy} />
    </main>
  );
}
