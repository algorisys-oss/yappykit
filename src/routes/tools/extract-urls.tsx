import ToolHero from '../../components/ToolHero';
import ExtractTool from '../../components/ExtractTool';
import { Preview } from '../previews/extract-urls';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/extract-urls/copy';

/** Extract URLs (English only; see src/catalogue). */
export default function Tool() {
  useSeo('extract-urls', copy);
  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="extract-urls" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <ExtractTool
        tool="extract-urls"
        kind="urls"
        noun={['link', 'links']}
        placeholder="Paste a page, a chat log or a document"
        note="Finds links that start with http://, https:// or www. A bare domain such as example.com is not picked up."
      />
      <ToolContent route="extract-urls" copy={copy} />
    </main>
  );
}
