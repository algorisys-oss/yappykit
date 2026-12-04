import { useSearchParams } from '@solidjs/router';
import ToolHero from '../../components/ToolHero';
import ReferenceTool from '../../components/ReferenceTool';
import { AsciiTablePreview } from '../tool-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { ASCII_TABLE } from '@core/reference/ascii';
import copy from '../../catalogue/ascii-table/copy';

/** ASCII Table (English only; see src/catalogue). ?q= prefills the search. */
export default function Tool() {
  useSeo('ascii-table', copy);
  const [params] = useSearchParams();
  const q = typeof params.q === 'string' ? params.q : '';

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="ascii-table" preview={AsciiTablePreview}>
        {copy.heroNote}
      </ToolHero>
      <ReferenceTool
        id="ascii-table"
        entries={ASCII_TABLE}
        searchLabel="Search characters"
        placeholder="A character, a number or a name, such as A, 65 or tab"
        initialQuery={q}
        dense
      />
      <ToolContent route="ascii-table" copy={copy} />
    </main>
  );
}
