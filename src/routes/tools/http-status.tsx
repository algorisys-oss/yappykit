import { useSearchParams } from '@solidjs/router';
import ToolHero from '../../components/ToolHero';
import ReferenceTool from '../../components/ReferenceTool';
import { HttpStatusPreview } from '../tool-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { HTTP_STATUSES } from '@core/reference/http-status';
import copy from '../../catalogue/http-status/copy';

/** HTTP Status Codes (English only; see src/catalogue). ?q= prefills the search. */
export default function Tool() {
  useSeo('http-status', copy);
  const [params] = useSearchParams();
  const q = typeof params.q === 'string' ? params.q : '';

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="http-status" preview={HttpStatusPreview}>
        {copy.heroNote}
      </ToolHero>
      <ReferenceTool
        id="http-status"
        entries={HTTP_STATUSES}
        searchLabel="Search status codes"
        placeholder="A number or a word, such as 404 or rate limit"
        initialQuery={q}
      />
      <ToolContent route="http-status" copy={copy} />
    </main>
  );
}
