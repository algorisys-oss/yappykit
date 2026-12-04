import { createSignal, Show } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import TextTool from '../../components/TextTool';
import { UnicodeConverterPreview } from '../tool-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { decodeUnicodeEscapes, encodeUnicodeEscapes, type AstralStyle } from '@core/text/unicode-escape';
import copy from '../../catalogue/unicode-converter/copy';

/** Unicode Escape Converter (English only; see src/catalogue). */
export default function Tool() {
  useSeo('unicode-converter', copy);
  const [astral, setAstral] = createSignal<AstralStyle>('brace');

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="unicode-converter" preview={UnicodeConverterPreview}>
        {copy.heroNote}
      </ToolHero>
      <TextTool
        id="unicode-converter"
        plainLabel="Text"
        codedLabel="Escaped"
        encode={(s) => encodeUnicodeEscapes(s, { astral: astral() })}
        decode={decodeUnicodeEscapes}
        options={(d) => (
          <Show when={d === 'encode'}>
            <SegmentedControl
              aria-label="Characters beyond U+FFFF"
              options={[
                { value: 'brace', label: '\\u{1f600} (JavaScript)' },
                { value: 'pair', label: '\\ud83d\\ude00 (JSON, Java)' },
              ]}
              value={astral()}
              onChange={setAstral}
            />
          </Show>
        )}
      />
      <ToolContent route="unicode-converter" copy={copy} />
    </main>
  );
}
