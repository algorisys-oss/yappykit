import ToolHero from '../../components/ToolHero';
import TagExtractTool from '../../components/TagExtractTool';
import { Preview } from '../previews/extract-hashtags';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/extract-hashtags/copy';

/** Extract Hashtags (English only; see src/catalogue). */
export default function Tool() {
  useSeo('extract-hashtags', copy);
  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="extract-hashtags" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <TagExtractTool
        id="extract-hashtags"
        kind="hashtag"
        noun={['hashtag', 'hashtags']}
        column="Hashtag"
        placeholder="Paste a caption, a post or a list of comments"
        note="#Travel and #travel are one tag on every network, so they are listed once, spelled as first seen. A tag with no letter, such as #2024, is skipped because networks do not link it."
      />
      <ToolContent route="extract-hashtags" copy={copy} />
    </main>
  );
}
