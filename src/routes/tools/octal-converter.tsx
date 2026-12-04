import { createSignal, Show } from 'solid-js';
import { Switch } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import TextTool from '../../components/TextTool';
import { Preview } from '../previews/octal-converter';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { decodeOctal, encodeOctal } from '@core/text/binary';
import copy from '../../catalogue/octal-converter/copy';

/** Text to Octal and Back, over UTF-8 bytes (English only; see src/catalogue). */
export default function Tool() {
  useSeo('octal-converter', copy);
  const [spaced, setSpaced] = createSignal(true);

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="octal-converter" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <TextTool
        id="octal-converter"
        plainLabel="Text"
        codedLabel="Octal"
        encode={(s) => encodeOctal(s, { separator: spaced() ? ' ' : '' })}
        decode={decodeOctal}
        options={(d) => (
          <Show when={d === 'encode'}>
            <label class="flex items-center gap-3 text-sm text-fg">
              <Switch checked={spaced()} onChange={setSpaced} />
              Space between bytes
            </label>
          </Show>
        )}
      />
      <ToolContent route="octal-converter" copy={copy} />
    </main>
  );
}
