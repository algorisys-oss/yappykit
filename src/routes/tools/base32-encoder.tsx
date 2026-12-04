import ToolHero from '../../components/ToolHero';
import TextTool from '../../components/TextTool';
import { Base32EncoderPreview } from '../tool-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { decodeBase32, encodeBase32 } from '@core/text/base32';
import copy from '../../catalogue/base32-encoder/copy';

/** Base32 Encode and Decode (RFC 4648) (English only; see src/catalogue). */
export default function Tool() {
  useSeo('base32-encoder', copy);

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="base32-encoder" preview={Base32EncoderPreview}>
        {copy.heroNote}
      </ToolHero>
      <TextTool
        id="base32-encoder"
        plainLabel="Text"
        codedLabel="Base32"
        encode={encodeBase32}
        decode={decodeBase32}
      />
      <ToolContent route="base32-encoder" copy={copy} />
    </main>
  );
}
