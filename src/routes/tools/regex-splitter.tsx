import ToolHero from '../../components/ToolHero';
import RegexListTool from '../../components/RegexListTool';
import { Preview } from '../previews/regex-splitter';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/regex-splitter/copy';

/** Any comma, semicolon or bar, with the spaces around it. */
const PATTERN = '\\s*[,;|]\\s*';

const TEXT = 'apples, pears;bananas  |  plums,,cherries ; figs';

/** Regex Splitter (English only; see src/catalogue). */
export default function Tool() {
  useSeo('regex-splitter', copy);

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="regex-splitter" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <RegexListTool
        tool="regex-splitter"
        mode="split"
        pattern={PATTERN}
        text={TEXT}
        outputLabel="Pieces, one per line"
        noun={['piece', 'pieces']}
        patternHint="The text is cut wherever this matches. A part in brackets is kept as a piece of its own; write (?:...) to group without keeping it."
        tidy={{ trim: true, dropEmpty: true }}
      />
      <ToolContent route="regex-splitter" copy={copy} />
    </main>
  );
}
