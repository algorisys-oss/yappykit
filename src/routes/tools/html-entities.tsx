import { createSignal, Show } from 'solid-js';
import { Switch } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import TextTool from '../../components/TextTool';
import { HtmlEntitiesPreview } from '../tool-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { decodeHtmlEntities, encodeHtmlEntities } from '@core/text/html-entities';
import copy from '../../catalogue/html-entities/copy';

/** HTML Entities Encode and Decode (English only; see src/catalogue). */
export default function Tool() {
  useSeo('html-entities', copy);
  const [nonAscii, setNonAscii] = createSignal(false);

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="html-entities" preview={HtmlEntitiesPreview}>
        {copy.heroNote}
      </ToolHero>
      <TextTool
        id="html-entities"
        plainLabel="Text"
        codedLabel="HTML"
        encode={(s) => encodeHtmlEntities(s, { nonAscii: nonAscii() })}
        decode={decodeHtmlEntities}
        options={(d) => (
          <Show when={d === 'encode'}>
            <label class="flex items-center gap-3 text-sm text-fg">
              <Switch checked={nonAscii()} onChange={setNonAscii} />
              Escape non-ASCII too (é as &amp;eacute;)
            </label>
          </Show>
        )}
      />
      <ToolContent route="html-entities" copy={copy} />
    </main>
  );
}
