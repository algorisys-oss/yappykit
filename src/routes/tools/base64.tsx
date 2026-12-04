import { createSignal, Show } from 'solid-js';
import { Switch } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import TextTool from '../../components/TextTool';
import { Base64Preview } from '../tool-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { decodeBase64, encodeBase64 } from '@core/text/base64';
import copy from '../../catalogue/base64/copy';

/** Base64 Encode and Decode (English only; see src/catalogue). */
export default function Tool() {
  useSeo('base64', copy);
  const [urlSafe, setUrlSafe] = createSignal(false);

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="base64" preview={Base64Preview}>
        {copy.heroNote}
      </ToolHero>
      <TextTool
        id="base64"
        plainLabel="Text"
        codedLabel="Base64"
        encode={(s) => encodeBase64(s, { urlSafe: urlSafe() })}
        decode={decodeBase64}
        options={(d) => (
          <Show when={d === 'encode'}>
            <label class="flex items-center gap-3 text-sm text-fg">
              <Switch checked={urlSafe()} onChange={setUrlSafe} />
              URL-safe (- and _ instead of + and /, no padding)
            </label>
          </Show>
        )}
      />
      <ToolContent route="base64" copy={copy} />
    </main>
  );
}
