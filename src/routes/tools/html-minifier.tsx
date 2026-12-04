import ToolHero from '../../components/ToolHero';
import TransformTool, { sizeNote } from '../../components/TransformTool';
import { HtmlMinifierPreview } from '../format-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { minifyHtml } from '@core/format/html';
import copy from '../../catalogue/html-minifier/copy';

/** HTML Minifier (English only; see src/catalogue). */
export default function Tool() {
  useSeo('html-minifier', copy);

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="html-minifier" preview={HtmlMinifierPreview}>
        {copy.heroNote}
      </ToolHero>
      <TransformTool
        id="html-minifier"
        inputLabel="Your HTML"
        outputLabel="Minified HTML"
        placeholder="<p>Paste HTML here</p>"
        transform={minifyHtml}
        note={sizeNote}
        extension="html"
      />
      <ToolContent route="html-minifier" copy={copy} />
    </main>
  );
}
