import { createSignal, Show } from 'solid-js';
import { SegmentedControl, Switch } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import GenerateTool, { Field, Gate, inputClass, type GeneratedOutput } from '../../components/GenerateTool';
import { HashPreview } from '../generate-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { Md5, SHA_ALGORITHMS, digest, hmac, toBase64, toHex, type ShaAlgorithm } from '@core/crypto/hash';
import copy from '../../catalogue/hash-generator/copy';

type Output = 'hex' | 'base64';

const NOTES: Partial<Record<ShaAlgorithm | 'MD5', string>> = {
  MD5: 'Not secure: checksums only. Two different inputs can be made to share an MD5.',
  'SHA-1': 'Weak: collisions have been made on purpose. Fine to match an old system, not for anything new.',
};

/**
 * Hash Generator (English only; see src/catalogue). Every hash re-runs as the
 * text changes. Text and key stay in this page's memory: never in the URL.
 */
export default function Tool() {
  useSeo('hash-generator', copy);
  const [text, setText] = createSignal('');
  const [output, setOutput] = createSignal<Output>('hex');
  const [useHmac, setUseHmac] = createSignal(false);
  const [key, setKey] = createSignal('');

  async function generate(): Promise<GeneratedOutput[]> {
    // Read every option before the first await, so GenerateTool tracks them.
    const data = new TextEncoder().encode(text());
    const hex = output() === 'hex';
    const write = hex ? toHex : toBase64;
    const keyed = useHmac();
    const keyBytes = new TextEncoder().encode(key());

    const rows: GeneratedOutput[] = [];
    // HMAC-MD5 is not offered: nothing new should be built on MD5.
    if (!keyed) rows.push({ label: 'MD5', text: write(new Md5().update(data).digest()), rows: 1, notes: [NOTES.MD5!] });
    const sums = await Promise.all(SHA_ALGORITHMS.map((a) => (keyed ? hmac(a, keyBytes, data) : digest(a, data))));
    SHA_ALGORITHMS.forEach((a, i) => {
      const note = NOTES[a];
      rows.push({
        label: keyed ? `HMAC-${a}` : a,
        text: write(sums[i]!),
        rows: a === 'SHA-512' || (a === 'SHA-384' && hex) ? 2 : 1,
        notes: note ? [note] : undefined,
      });
    });
    return rows;
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="hash-generator" preview={HashPreview}>
        {copy.heroNote}
      </ToolHero>
      <Gate tool="hash-generator">
        <GenerateTool
          id="hash"
          regenerate={false}
          generate={generate}
          footnote="Worked out on this device. The text and the key are not sent anywhere."
        >
          <Field id="hash-text" label="Text" hint="Hashed exactly as typed, as UTF-8. A trailing space or newline changes every hash.">
            <textarea
              id="hash-text"
              rows={5}
              value={text()}
              onInput={(e) => setText(e.currentTarget.value)}
              spellcheck={false}
              aria-describedby="hash-text-hint"
              class="box-border w-full rounded border border-border bg-bg p-3 font-mono text-sm text-fg"
            />
          </Field>
          <div>
            <p class="mb-1 text-sm font-medium">Output</p>
            <SegmentedControl
              aria-label="Output"
              options={[
                { value: 'hex', label: 'Hex' },
                { value: 'base64', label: 'Base64' },
              ]}
              value={output()}
              onChange={setOutput}
            />
          </div>
          <label class="flex min-h-11 items-center gap-3 text-sm text-fg">
            <Switch checked={useHmac()} onChange={setUseHmac} />
            HMAC (keyed hash)
          </label>
          <Show when={useHmac()}>
            <Field id="hash-key" label="Key" hint="Used as UTF-8 text. An empty key is allowed, as RFC 2104 says.">
              <input
                id="hash-key"
                type="text"
                autocomplete="off"
                spellcheck={false}
                value={key()}
                onInput={(e) => setKey(e.currentTarget.value)}
                aria-describedby="hash-key-hint"
                class={`${inputClass} font-mono`}
              />
            </Field>
          </Show>
        </GenerateTool>
      </Gate>
      <ToolContent route="hash-generator" copy={copy} />
    </main>
  );
}
