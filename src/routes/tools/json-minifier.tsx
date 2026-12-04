import ToolHero from '../../components/ToolHero';
import TransformTool, { sizeNote } from '../../components/TransformTool';
import { Preview } from '../previews/json-minifier';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { minifyJson } from '@core/json/print';
import copy from '../../catalogue/json-minifier/copy';

/** JSON Minifier (English only; see src/catalogue). */
export default function Tool() {
  useSeo('json-minifier', copy);

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="json-minifier" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <TransformTool
        id="json-minifier"
        inputLabel="Your JSON"
        outputLabel="Minified JSON"
        placeholder={'{\n  "name": "Ada",\n  "langs": ["en", "fr"]\n}'}
        transform={minifyJson}
        note={sizeNote}
        extension="json"
      />
      <ToolContent route="json-minifier" copy={copy} />
    </main>
  );
}
