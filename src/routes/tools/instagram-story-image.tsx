import ToolHero from '../../components/ToolHero';
import SocialCanvasTool from '../../components/SocialCanvasTool';
import { Preview } from '../previews/instagram-story-image';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/instagram-story-image/copy';

/** Instagram Story Image (English only; see src/catalogue): the social image composer, preset to this platform's size. */
export default function InstagramStoryImage() {
  useSeo('instagram-story-image', copy);
  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="instagram-story-image" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8">
        <SocialCanvasTool id="instagram-story-image" formats={['instagram-story']} titlePlaceholder="New post is live" />
      </div>
      <ToolContent route="instagram-story-image" copy={copy} />
    </main>
  );
}
