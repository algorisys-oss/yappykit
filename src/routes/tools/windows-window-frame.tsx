import ToolHero from '../../components/ToolHero';
import MockupTool from '../../components/MockupTool';
import { Preview } from '../previews/windows-window-frame';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/windows-window-frame/copy';

/** Windows Window Frame (English only; see src/catalogue): the screenshot in a Windows-style window. The frame and preview live in MockupTool. */
export default function WindowsWindowFrame() {
  useSeo('windows-window-frame', copy);
  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="windows-window-frame" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8">
        <MockupTool id="windows-window-frame" kind="windows" />
      </div>
      <ToolContent route="windows-window-frame" copy={copy} />
    </main>
  );
}
