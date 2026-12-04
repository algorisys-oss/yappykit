import ToolHero from '../../components/ToolHero';
import ExtractTool from '../../components/ExtractTool';
import { Preview } from '../previews/extract-numbers';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/extract-numbers/copy';

/** Extract Numbers (English only; see src/catalogue). */
export default function Tool() {
  useSeo('extract-numbers', copy);
  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="extract-numbers" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <ExtractTool
        tool="extract-numbers"
        kind="numbers"
        noun={['number', 'numbers']}
        placeholder="Paste a report, an invoice or a table"
        note="Numbers are listed as written: 1,234.50 stays 1,234.50. A minus sign counts only when it does not follow a letter or digit, so 10-20 gives 10 and 20."
      />
      <ToolContent route="extract-numbers" copy={copy} />
    </main>
  );
}
