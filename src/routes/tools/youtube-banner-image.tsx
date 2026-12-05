import ToolHero from '../../components/ToolHero';
import SocialCanvasTool from '../../components/SocialCanvasTool';
import { Preview } from '../previews/youtube-banner-image';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/youtube-banner-image/copy';

/** YouTube Banner Image (English only; see src/catalogue): the social image composer, preset to this platform's size. */
export default function YoutubeBannerImage() {
  useSeo('youtube-banner-image', copy);
  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="youtube-banner-image" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8">
        <SocialCanvasTool id="youtube-banner-image" formats={['youtube-banner']} titlePlaceholder="New videos every Friday" />
      </div>
      <ToolContent route="youtube-banner-image" copy={copy} />
    </main>
  );
}
