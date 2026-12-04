import { useSearchParams } from '@solidjs/router';
import ToolHero from '../../components/ToolHero';
import ReferenceTool from '../../components/ReferenceTool';
import { HttpHeadersReferencePreview } from '../tool-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { HTTP_HEADERS } from '@core/reference/http-headers';
import copy from '../../catalogue/http-headers-reference/copy';

/** HTTP Headers Reference (English only; see src/catalogue). ?q= prefills the search. */
export default function Tool() {
  useSeo('http-headers-reference', copy);
  const [params] = useSearchParams();
  const q = typeof params.q === 'string' ? params.q : '';

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="http-headers-reference" preview={HttpHeadersReferencePreview}>
        {copy.heroNote}
      </ToolHero>
      <ReferenceTool
        id="http-headers-reference"
        entries={HTTP_HEADERS}
        searchLabel="Search headers"
        placeholder="A name or a word, such as cache or cors"
        initialQuery={q}
      />
      <ToolContent route="http-headers-reference" copy={copy} />
    </main>
  );
}
