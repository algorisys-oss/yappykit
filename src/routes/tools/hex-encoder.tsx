import { createSignal, Show } from 'solid-js';
import { Switch } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import TextTool from '../../components/TextTool';
import { HexEncoderPreview } from '../tool-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { decodeHex, encodeHex } from '@core/text/hex';
import copy from '../../catalogue/hex-encoder/copy';

/** Text to Hex and Back, over UTF-8 bytes (English only; see src/catalogue). */
export default function Tool() {
  useSeo('hex-encoder', copy);
  const [spaced, setSpaced] = createSignal(true);

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="hex-encoder" preview={HexEncoderPreview}>
        {copy.heroNote}
      </ToolHero>
      <TextTool
        id="hex-encoder"
        plainLabel="Text"
        codedLabel="Hex"
        encode={(s) => encodeHex(s, { separator: spaced() ? ' ' : '' })}
        decode={decodeHex}
        options={(d) => (
          <Show when={d === 'encode'}>
            <label class="flex items-center gap-3 text-sm text-fg">
              <Switch checked={spaced()} onChange={setSpaced} />
              Space between bytes
            </label>
          </Show>
        )}
      />
      <ToolContent route="hex-encoder" copy={copy} />
    </main>
  );
}
