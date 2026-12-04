import { useSearchParams } from '@solidjs/router';
import ToolHero from '../../components/ToolHero';
import ReferenceTool from '../../components/ReferenceTool';
import { RegexLibraryPreview } from '../tool-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { REGEX_LIBRARY } from '@core/reference/regex-library';
import copy from '../../catalogue/regex-library/copy';

/** Regex Patterns (English only; see src/catalogue). ?q= prefills the search. */
export default function Tool() {
  useSeo('regex-library', copy);
  const [params] = useSearchParams();
  const q = typeof params.q === 'string' ? params.q : '';

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="regex-library" preview={RegexLibraryPreview}>
        {copy.heroNote}
      </ToolHero>
      <ReferenceTool
        id="regex-library"
        entries={REGEX_LIBRARY}
        searchLabel="Search patterns"
        placeholder="What to match, such as email, date or ip"
        initialQuery={q}
      />
      <ToolContent route="regex-library" copy={copy} />
    </main>
  );
}
