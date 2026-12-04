import { createSignal, For, onMount } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import GenerateTool, { Field, Gate, inputClass, type GeneratedOutput } from '../../components/GenerateTool';
import { KeyPairPreview } from '../generate-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { probeEd25519 } from '@core/capability';
import { generateKeyPair, spkiFingerprint, type Curve } from '@core/crypto/keys';
import copy from '../../catalogue/key-pair-generator/copy';

const CURVES: ReadonlyArray<{ value: Curve; label: string }> = [
  { value: 'P-256', label: 'P-256 (ES256)' },
  { value: 'P-384', label: 'P-384 (ES384)' },
  { value: 'Ed25519', label: 'Ed25519 (EdDSA)' },
];

const ED25519_OFF =
  'Ed25519 is turned off: this browser’s WebCrypto cannot make Ed25519 keys. It needs Chrome or Edge 137, Firefox 129 or Safari 17.';

/**
 * Key Pair Generator (English only; see src/catalogue). Ed25519 cannot be
 * detected without trying it, so the page probes once and turns that one
 * curve off where the probe fails.
 */
export default function Tool() {
  useSeo('key-pair-generator', copy);
  const [curve, setCurve] = createSignal<Curve>('P-256');
  const [ed25519, setEd25519] = createSignal<boolean | null>(null);

  onMount(() => void probeEd25519().then(setEd25519));

  async function generate(): Promise<GeneratedOutput[]> {
    const c = curve();
    const k = await generateKeyPair(c);
    const fingerprint = await spkiFingerprint(k.spki);
    const pem = 'application/x-pem-file';
    const json = 'application/json';
    return [
      { label: 'Public key (PEM)', text: k.publicPem, filename: 'public.pem', mime: pem, rows: c === 'P-384' ? 5 : 4 },
      {
        label: 'Private key (PEM)',
        text: k.privatePem,
        filename: 'private.pem',
        mime: pem,
        rows: c === 'P-384' ? 6 : 5,
        notes: ['Not encrypted. Keep it like a password, and never share it.'],
      },
      { label: 'Public key (JWK)', text: JSON.stringify(k.publicJwk, null, 2), filename: 'public.jwk.json', mime: json, rows: 6 },
      {
        label: 'Private key (JWK)',
        text: JSON.stringify(k.privateJwk, null, 2),
        filename: 'private.jwk.json',
        mime: json,
        rows: 7,
        notes: ['The "d" field is the private key. Never paste this JWK into anything public.'],
      },
      { label: 'SHA-256 fingerprint', text: fingerprint, rows: 2, notes: ['The SHA-256 of the public key’s bytes. Use it to check later that two copies are the same key.'] },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="key-pair-generator" preview={KeyPairPreview}>
        {copy.heroNote}
      </ToolHero>
      <Gate tool="key-pair-generator">
        <GenerateTool
          id="keypair"
          generate={generate}
          busy="Making the key pair…"
          footnote="Made on this device by your browser’s WebCrypto. Nothing is uploaded or stored."
        >
          <Field id="keypair-curve" label="Curve" hint={ed25519() === false ? ED25519_OFF : 'P-256 works with every library. Check the other end accepts Ed25519 before you pick it.'}>
            <select
              id="keypair-curve"
              value={curve()}
              onChange={(e) => setCurve(e.currentTarget.value as Curve)}
              aria-describedby="keypair-curve-hint"
              class={inputClass}
            >
              <For each={CURVES}>
                {(c) => (
                  <option value={c.value} disabled={c.value === 'Ed25519' && ed25519() === false}>
                    {c.label}
                  </option>
                )}
              </For>
            </select>
          </Field>
        </GenerateTool>
      </Gate>
      <ToolContent route="key-pair-generator" copy={copy} />
    </main>
  );
}
