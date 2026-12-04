import { createSignal } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import TransformTool from '../../components/TransformTool';
import { Rot13Preview } from '../text-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { rot13, rot47 } from '@core/text/rot13';
import copy from '../../catalogue/rot13/copy';

type Cipher = 'rot13' | 'rot47';

/**
 * ROT13 and ROT47 (English only; see src/catalogue). Both undo themselves, so
 * one box serves for encoding and decoding and there is no direction to pick.
 */
export default function Tool() {
  useSeo('rot13', copy);
  const [cipher, setCipher] = createSignal<Cipher>('rot13');

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="rot13" preview={Rot13Preview}>
        {copy.heroNote}
      </ToolHero>
      <TransformTool
        id="rot13"
        inputLabel="Text"
        outputLabel={cipher() === 'rot13' ? 'ROT13' : 'ROT47'}
        placeholder="Why did the chicken cross the road?"
        mono={false}
        transform={(s) => (cipher() === 'rot13' ? rot13(s) : rot47(s))}
        options={
          <SegmentedControl
            aria-label="Cipher"
            options={[
              { value: 'rot13', label: 'ROT13 (letters)' },
              { value: 'rot47', label: 'ROT47 (letters, digits, symbols)' },
            ]}
            value={cipher()}
            onChange={setCipher}
          />
        }
      />
      <ToolContent route="rot13" copy={copy} />
    </main>
  );
}
