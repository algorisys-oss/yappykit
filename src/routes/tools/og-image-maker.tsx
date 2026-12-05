import ToolHero from '../../components/ToolHero';
import SocialCanvasTool from '../../components/SocialCanvasTool';
import { Preview } from '../previews/og-image-maker';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/og-image-maker/copy';

/** OG Image Maker (English only; see src/catalogue): the social image composer, preset to this platform's size. */
export default function OgImageMaker() {
  useSeo('og-image-maker', copy);
  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="og-image-maker" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8">
        <SocialCanvasTool id="og-image-maker" formats={['og']} titlePlaceholder="Launch day: everything new in 2.0" />
      </div>
      <ToolContent route="og-image-maker" copy={copy} />
    </main>
  );
}
