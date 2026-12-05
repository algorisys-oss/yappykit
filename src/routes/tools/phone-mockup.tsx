import ToolHero from '../../components/ToolHero';
import MockupTool from '../../components/MockupTool';
import { Preview } from '../previews/phone-mockup';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/phone-mockup/copy';

/** Phone Mockup (English only; see src/catalogue): the screenshot on a phone drawn from plain shapes. The frame and preview live in MockupTool. */
export default function PhoneMockup() {
  useSeo('phone-mockup', copy);
  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="phone-mockup" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8">
        <MockupTool id="phone-mockup" kind="phone" />
      </div>
      <ToolContent route="phone-mockup" copy={copy} />
    </main>
  );
}
