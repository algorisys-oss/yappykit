import ToolHero from '../../components/ToolHero';
import LetterStyleTool from '../../components/LetterStyleTool';
import { Preview } from '../previews/upside-down-text';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/upside-down-text/copy';

/** Upside Down Text (English only; see src/catalogue). */
export default function Tool() {
  useSeo('upside-down-text', copy);
  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="upside-down-text" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <LetterStyleTool
        id="upside-down-text"
        styles={[{ id: 'upside-down', label: 'Upside down' }]}
        placeholder="Turn this over"
        outputLabel="Upside-down text"
      />
      <ToolContent route="upside-down-text" copy={copy} />
    </main>
  );
}
