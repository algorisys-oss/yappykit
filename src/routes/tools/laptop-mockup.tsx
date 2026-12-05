import ToolHero from '../../components/ToolHero';
import MockupTool from '../../components/MockupTool';
import { Preview } from '../previews/laptop-mockup';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/laptop-mockup/copy';

/** Laptop Mockup (English only; see src/catalogue): the screenshot on a laptop drawn from plain shapes. The frame and preview live in MockupTool. */
export default function LaptopMockup() {
  useSeo('laptop-mockup', copy);
  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="laptop-mockup" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8">
        <MockupTool id="laptop-mockup" kind="laptop" />
      </div>
      <ToolContent route="laptop-mockup" copy={copy} />
    </main>
  );
}
