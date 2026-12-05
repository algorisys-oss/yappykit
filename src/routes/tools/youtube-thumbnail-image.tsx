import ToolHero from '../../components/ToolHero';
import SocialCanvasTool from '../../components/SocialCanvasTool';
import { Preview } from '../previews/youtube-thumbnail-image';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/youtube-thumbnail-image/copy';

/** YouTube Thumbnail Image (English only; see src/catalogue): the social image composer, preset to this platform's size. */
export default function YoutubeThumbnailImage() {
  useSeo('youtube-thumbnail-image', copy);
  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="youtube-thumbnail-image" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8">
        <SocialCanvasTool id="youtube-thumbnail-image" formats={['youtube-thumbnail']} titlePlaceholder="I tried it for 30 days" />
      </div>
      <ToolContent route="youtube-thumbnail-image" copy={copy} />
    </main>
  );
}
