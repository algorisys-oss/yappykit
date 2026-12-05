import ToolHero from '../../components/ToolHero';
import SocialCanvasTool from '../../components/SocialCanvasTool';
import { Preview } from '../previews/linkedin-banner-image';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/linkedin-banner-image/copy';

/** LinkedIn Banner Image (English only; see src/catalogue): the social image composer, preset to this platform's size. */
export default function LinkedinBannerImage() {
  useSeo('linkedin-banner-image', copy);
  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="linkedin-banner-image" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8">
        <SocialCanvasTool id="linkedin-banner-image" formats={['linkedin-banner']} titlePlaceholder="Helping teams ship faster" />
      </div>
      <ToolContent route="linkedin-banner-image" copy={copy} />
    </main>
  );
}
