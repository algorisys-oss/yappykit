import ToolHero from '../../components/ToolHero';
import SocialCanvasTool from '../../components/SocialCanvasTool';
import { Preview } from '../previews/linkedin-post-image';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/linkedin-post-image/copy';

/** LinkedIn Post Image (English only; see src/catalogue): the social image composer, preset to this platform's size. */
export default function LinkedinPostImage() {
  useSeo('linkedin-post-image', copy);
  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="linkedin-post-image" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8">
        <SocialCanvasTool id="linkedin-post-image" formats={['linkedin-post']} titlePlaceholder="We are hiring" />
      </div>
      <ToolContent route="linkedin-post-image" copy={copy} />
    </main>
  );
}
