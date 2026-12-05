import ToolHero from '../../components/ToolHero';
import MockupTool from '../../components/MockupTool';
import { Preview } from '../previews/macos-window-frame';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/macos-window-frame/copy';

/** macOS Window Frame (English only; see src/catalogue): the screenshot in a macOS-style window. The frame and preview live in MockupTool. */
export default function MacosWindowFrame() {
  useSeo('macos-window-frame', copy);
  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="macos-window-frame" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8">
        <MockupTool id="macos-window-frame" kind="macos" />
      </div>
      <ToolContent route="macos-window-frame" copy={copy} />
    </main>
  );
}
