import ToolHero from '../../components/ToolHero';
import TransformTool from '../../components/TransformTool';
import { Preview } from '../previews/json-unescape';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { unescapeJsonString } from '@core/json/escape';
import copy from '../../catalogue/json-unescape/copy';

/** JSON Unescape (English only; see src/catalogue). */
export default function Tool() {
  useSeo('json-unescape', copy);

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="json-unescape" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <TransformTool
        id="json-unescape"
        inputLabel="JSON string"
        outputLabel="Plain text"
        placeholder={'"Line one\\nLine two \\u00e9"'}
        transform={unescapeJsonString}
        extension="txt"
      />
      <ToolContent route="json-unescape" copy={copy} />
    </main>
  );
}
