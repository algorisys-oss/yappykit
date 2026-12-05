import ToolHero from '../../components/ToolHero';
import SocialCanvasTool from '../../components/SocialCanvasTool';
import { Preview } from '../previews/x-header-image';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/x-header-image/copy';

/** X Header Image (English only; see src/catalogue): the social image composer, preset to this platform's size. */
export default function XHeaderImage() {
  useSeo('x-header-image', copy);
  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="x-header-image" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8">
        <SocialCanvasTool id="x-header-image" formats={['x-header']} titlePlaceholder="Writing about design and code" />
      </div>
      <ToolContent route="x-header-image" copy={copy} />
    </main>
  );
}
