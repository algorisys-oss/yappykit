import ToolHero from '../../components/ToolHero';
import SocialCanvasTool from '../../components/SocialCanvasTool';
import { Preview } from '../previews/x-post-image';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/x-post-image/copy';

/** X Post Image (English only; see src/catalogue): the social image composer, preset to this platform's size. */
export default function XPostImage() {
  useSeo('x-post-image', copy);
  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="x-post-image" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8">
        <SocialCanvasTool id="x-post-image" formats={['x-post']} titlePlaceholder="Our results are in" />
      </div>
      <ToolContent route="x-post-image" copy={copy} />
    </main>
  );
}
