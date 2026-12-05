import ToolHero from '../../components/ToolHero';
import SocialCanvasTool, { ALL_FORMATS } from '../../components/SocialCanvasTool';
import { Preview } from '../previews/social-image-maker';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/social-image-maker/copy';

/** Social Image Maker (English only; see src/catalogue): the social image composer, preset to this platform's size. */
export default function SocialImageMaker() {
  useSeo('social-image-maker', copy);
  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="social-image-maker" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8">
        <SocialCanvasTool id="social-image-maker" formats={ALL_FORMATS} titlePlaceholder="Your headline" />
      </div>
      <ToolContent route="social-image-maker" copy={copy} />
    </main>
  );
}
