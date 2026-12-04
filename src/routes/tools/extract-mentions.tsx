import ToolHero from '../../components/ToolHero';
import TagExtractTool from '../../components/TagExtractTool';
import { Preview } from '../previews/extract-mentions';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/extract-mentions/copy';

/** Extract Mentions (English only; see src/catalogue). */
export default function Tool() {
  useSeo('extract-mentions', copy);
  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="extract-mentions" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <TagExtractTool
        id="extract-mentions"
        kind="mention"
        noun={['mention', 'mentions']}
        column="Mention"
        placeholder="Paste a post, a thread or a list of comments"
        note="Email addresses are left out. Bluesky handles such as @ana.bsky.social and Mastodon addresses such as @ana@mastodon.social are kept whole. This finds text shaped like a handle; it does not check the account exists."
      />
      <ToolContent route="extract-mentions" copy={copy} />
    </main>
  );
}
