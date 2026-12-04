import ToolHero from '../../components/ToolHero';
import TransformTool, { sizeNote } from '../../components/TransformTool';
import { CssMinifierPreview } from '../format-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { minifyCss } from '@core/format/css';
import copy from '../../catalogue/css-minifier/copy';

/** CSS Minifier (English only; see src/catalogue). */
export default function Tool() {
  useSeo('css-minifier', copy);

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="css-minifier" preview={CssMinifierPreview}>
        {copy.heroNote}
      </ToolHero>
      <TransformTool
        id="css-minifier"
        inputLabel="Your CSS"
        outputLabel="Minified CSS"
        placeholder=".card { margin: 0 auto; }"
        transform={minifyCss}
        note={sizeNote}
        extension="css"
      />
      <ToolContent route="css-minifier" copy={copy} />
    </main>
  );
}
