import ToolHero from '../../components/ToolHero';
import SocialCanvasTool from '../../components/SocialCanvasTool';
import { Preview } from '../previews/instagram-post-image';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/instagram-post-image/copy';

/** Instagram Post Image (English only; see src/catalogue): the social image composer, preset to this platform's size. */
export default function InstagramPostImage() {
  useSeo('instagram-post-image', copy);
  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="instagram-post-image" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8">
        <SocialCanvasTool id="instagram-post-image" formats={['instagram-square', 'instagram-portrait']} titlePlaceholder="Five things we learned this week" />
      </div>
      <ToolContent route="instagram-post-image" copy={copy} />
    </main>
  );
}
