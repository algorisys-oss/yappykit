import { createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import GenerateTool, { Field, clampInt, inputClass, type GeneratedOutput } from '../../components/GenerateTool';
import { CalcSelect } from '../../components/CalcExtras';
import { NanoidPreview } from '../generate-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { buildAlphabet, entropyBits, idsBeforeCollision, nanoid, NANOID_ALPHABET, roughCount, SETS } from '@core/generate/ids';
import copy from '../../catalogue/nanoid-generator/copy';

type AlphabetId = 'url' | 'digits' | 'lower' | 'readable' | 'custom';

const ALPHABETS: ReadonlyArray<{ value: AlphabetId; label: string }> = [
  { value: 'url', label: 'URL-safe (A-Z, a-z, 0-9, - and _)' },
  { value: 'digits', label: 'Numbers (0-9)' },
  { value: 'lower', label: 'Lowercase and numbers' },
  { value: 'readable', label: 'No lookalikes (letters and digits without I, l, 1, O, 0, o)' },
  { value: 'custom', label: 'Custom' },
];

function alphabetFor(id: AlphabetId, custom: string): string {
  switch (id) {
    case 'url': return NANOID_ALPHABET;
    case 'digits': return SETS.digits;
    case 'lower': return SETS.lower + SETS.digits;
    case 'readable': return buildAlphabet({ lower: true, upper: true, digits: true, symbols: false, noLookalikes: true });
    case 'custom': return [...new Set(custom)].join('');
  }
}

/** One line on how strong the settings are: bits, and the 1% collision point. */
function strengthLine(alphabetSize: number, length: number): string {
  const bits = entropyBits(alphabetSize, length);
  const shown = bits.toFixed(bits < 10 ? 1 : 0);
  if (bits === 0) return 'A one-character alphabet gives the same ID every time.';
  // 2^bits overflows a double past about 1,000 bits; long before that the count means nothing.
  const safe = bits > 256 ? 'far more IDs than will ever be made' : `about ${roughCount(idsBeforeCollision(bits, 0.01))} IDs`;
  return `${shown} bits of entropy. You can make ${safe} before there is a 1% chance that two match.`;
}

/** Nano ID Generator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('nanoid-generator', copy);
  const [alphabet, setAlphabet] = createSignal<AlphabetId>('url');
  const [custom, setCustom] = createSignal('0123456789abcdef');
  const [length, setLength] = createSignal('21');
  const [count, setCount] = createSignal('5');

  function generate(): GeneratedOutput[] {
    const chars = alphabetFor(alphabet(), custom());
    const size = clampInt(length(), 1, 128, 21);
    const n = clampInt(count(), 1, 1000, 5);
    const alphabetSize = [...chars].length;
    if (alphabetSize === 0) throw new Error('Type at least one character to build the IDs from.');
    const text = Array.from({ length: n }, () => nanoid(size, chars)).join('\n');
    return [
      {
        label: n === 1 ? 'Nano ID' : `${n} Nano IDs`,
        text,
        filename: 'nanoids.txt',
        rows: n === 1 ? 1 : Math.min(n, 12),
        notes: [strengthLine(alphabetSize, size)],
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="nanoid-generator" preview={NanoidPreview}>
        {copy.heroNote}
      </ToolHero>
      <GenerateTool id="nanoid" generate={generate} footnote="Made on this device. Nothing is uploaded.">
        <CalcSelect id="nanoid-alphabet" label="Alphabet" value={alphabet()} onChange={setAlphabet} options={ALPHABETS} />
        <Show when={alphabet() === 'custom'}>
          <Field id="nanoid-custom" label="Characters" hint="Each character counts once, however often you type it.">
            <input
              id="nanoid-custom"
              type="text"
              value={custom()}
              onInput={(e) => setCustom(e.currentTarget.value)}
              spellcheck={false}
              aria-describedby="nanoid-custom-hint"
              class={`${inputClass} font-mono`}
            />
          </Field>
        </Show>
        <div class="grid gap-4 sm:grid-cols-2">
          <Field id="nanoid-length" label="Length" hint="21 is the standard. Up to 128.">
            <input
              id="nanoid-length"
              type="number"
              min="1"
              max="128"
              inputMode="numeric"
              value={length()}
              onInput={(e) => setLength(e.currentTarget.value)}
              aria-describedby="nanoid-length-hint"
              class={inputClass}
            />
          </Field>
          <Field id="nanoid-count" label="How many" hint="From 1 to 1,000.">
            <input
              id="nanoid-count"
              type="number"
              min="1"
              max="1000"
              inputMode="numeric"
              value={count()}
              onInput={(e) => setCount(e.currentTarget.value)}
              aria-describedby="nanoid-count-hint"
              class={inputClass}
            />
          </Field>
        </div>
      </GenerateTool>
      <ToolContent route="nanoid-generator" copy={copy} />
    </main>
  );
}
