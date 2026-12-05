import ToolHero from '../../components/ToolHero';
import MockupTool from '../../components/MockupTool';
import { Preview } from '../previews/browser-mockup';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/browser-mockup/copy';

/** Browser Mockup (English only; see src/catalogue): the screenshot in a browser window you draw. The frame and preview live in MockupTool. */
export default function BrowserMockup() {
  useSeo('browser-mockup', copy);
  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="browser-mockup" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8">
        <MockupTool id="browser-mockup" kind="browser" />
      </div>
      <ToolContent route="browser-mockup" copy={copy} />
    </main>
  );
}
