import { createSignal } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import GenerateTool, { Gate, type GeneratedOutput } from '../../components/GenerateTool';
import { RsaKeyPreview } from '../generate-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { generateRsaKeyPair, spkiFingerprint } from '@core/crypto/keys';
import copy from '../../catalogue/rsa-key-generator/copy';

type Size = '2048' | '3072' | '4096';

/**
 * RSA Key Generator (English only; see src/catalogue). The pair is made by
 * WebCrypto on this device and lives only in this page until copied.
 */
export default function Tool() {
  useSeo('rsa-key-generator', copy);
  const [size, setSize] = createSignal<Size>('3072');

  async function generate(): Promise<GeneratedOutput[]> {
    const bits = Number(size());
    const k = await generateRsaKeyPair(bits);
    const fingerprint = await spkiFingerprint(k.spki);
    return [
      { label: 'Public key (SPKI PEM)', text: k.publicPem, filename: 'public.pem', mime: 'application/x-pem-file', rows: 8 },
      {
        label: 'Private key (PKCS#8 PEM)',
        text: k.privatePem,
        filename: 'private.pem',
        mime: 'application/x-pem-file',
        rows: 10,
        notes: ['Not encrypted. Keep it like a password, and never share it.'],
      },
      { label: 'SHA-256 fingerprint', text: fingerprint, rows: 2, notes: ['The SHA-256 of the public key’s bytes. Use it to check later that two copies are the same key.'] },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="rsa-key-generator" preview={RsaKeyPreview}>
        {copy.heroNote}
      </ToolHero>
      <Gate tool="rsa-key-generator">
        <GenerateTool
          id="rsa"
          generate={generate}
          busy={size() === '4096' ? 'Making a 4096-bit key. This can take a few seconds.' : 'Making the key pair…'}
          footnote="Made on this device by your browser’s WebCrypto. Nothing is uploaded or stored."
        >
          <div>
            <p class="mb-1 text-sm font-medium">Key size</p>
            <SegmentedControl
              aria-label="Key size"
              options={[
                { value: '2048', label: '2048 bits' },
                { value: '3072', label: '3072 bits' },
                { value: '4096', label: '4096 bits' },
              ]}
              value={size()}
              onChange={setSize}
            />
            <p class="mt-1 text-xs text-muted">2048 works everywhere. 3072 suits a key you will keep for years. 4096 is slower and rarely needed.</p>
          </div>
        </GenerateTool>
      </Gate>
      <ToolContent route="rsa-key-generator" copy={copy} />
    </main>
  );
}
