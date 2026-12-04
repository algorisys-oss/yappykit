import { createSignal } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import TextTool from '../../components/TextTool';
import { UrlEncoderPreview } from '../tool-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { decodeUrl, encodeUrl, type UrlMode } from '@core/text/url';
import copy from '../../catalogue/url-encoder/copy';

/** URL Encode and Decode: part of a URL (encodeURIComponent) or a whole one (encodeURI) (English only; see src/catalogue). */
export default function Tool() {
  useSeo('url-encoder', copy);
  const [mode, setMode] = createSignal<UrlMode>('component');

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="url-encoder" preview={UrlEncoderPreview}>
        {copy.heroNote}
      </ToolHero>
      <TextTool
        id="url-encoder"
        plainLabel="Text"
        codedLabel="URL-encoded"
        encode={(s) => encodeUrl(s, mode())}
        decode={(s) => decodeUrl(s, mode())}
        options={() => (
          <SegmentedControl
            aria-label="What the text is"
            options={[
              { value: 'component', label: 'Part of a URL' },
              { value: 'full', label: 'Whole URL' },
            ]}
            value={mode()}
            onChange={setMode}
          />
        )}
      />
      <ToolContent route="url-encoder" copy={copy} />
    </main>
  );
}
