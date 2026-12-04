import { createSignal, Show } from 'solid-js';
import { Switch } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import GenerateTool, { Field, clampInt, inputClass, type GeneratedOutput } from '../../components/GenerateTool';
import { CalcModes, CalcSelect } from '../../components/CalcExtras';
import { RandomStringPreview } from '../generate-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { buildAlphabet, entropyBits, secret, type SecretEncoding } from '@core/generate/ids';
import { randomString } from '@core/generate/random';
import copy from '../../catalogue/random-string/copy';

type Preset = 'password' | 'alnum' | 'secret' | 'custom';

const PRESETS: ReadonlyArray<{ value: Preset; label: string }> = [
  { value: 'password', label: 'Password-like' },
  { value: 'alnum', label: 'Letters and digits' },
  { value: 'secret', label: 'Secret key' },
  { value: 'custom', label: 'Custom' },
];

const BYTES = [
  { value: '16', label: '16 bytes (128 bits)' },
  { value: '32', label: '32 bytes (256 bits)' },
  { value: '64', label: '64 bytes (512 bits)' },
] as const;

const ENCODINGS: ReadonlyArray<{ value: SecretEncoding; label: string }> = [
  { value: 'hex', label: 'Hex' },
  { value: 'base64', label: 'Base64' },
  { value: 'base64url', label: 'Base64url' },
];

function strength(bits: number): string {
  const verdict = bits >= 128 ? 'Strong enough for keys and tokens.' : bits >= 80 ? 'Fine for most passwords; use 128 or more for keys and tokens.' : 'Weak: easy to guess with enough tries. Add length or characters.';
  return `${Math.floor(bits)} bits of randomness. ${verdict}`;
}

/** Random String Generator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('random-string', copy);
  const [preset, setPreset] = createSignal<Preset>('password');
  const [lower, setLower] = createSignal(true);
  const [upper, setUpper] = createSignal(true);
  const [digits, setDigits] = createSignal(true);
  const [symbols, setSymbols] = createSignal(true);
  const [noLookalikes, setNoLookalikes] = createSignal(false);
  const [extra, setExtra] = createSignal('');
  const [exclude, setExclude] = createSignal('');
  const [length, setLength] = createSignal('20');
  const [count, setCount] = createSignal('1');
  const [bytes, setBytes] = createSignal<string>('32');
  const [encoding, setEncoding] = createSignal<SecretEncoding>('hex');

  function choosePreset(p: Preset) {
    setPreset(p);
    if (p !== 'password' && p !== 'alnum') return;
    setLower(true);
    setUpper(true);
    setDigits(true);
    setSymbols(p === 'password');
    setNoLookalikes(false);
    setExtra('');
    setExclude('');
    setLength(p === 'password' ? '20' : '24');
  }
  /** Any change to the character choices makes the set your own. */
  const own = (set: (v: boolean) => void) => (v: boolean) => {
    set(v);
    if (preset() !== 'secret') setPreset('custom');
  };

  function generate(): GeneratedOutput[] {
    const n = clampInt(count(), 1, 100, 1);
    const many = (one: () => string) => Array.from({ length: n }, one).join('\n');
    const rows = n === 1 ? 1 : Math.min(n, 12);
    if (preset() === 'secret') {
      const b = Number(bytes());
      const enc = encoding();
      return [{ label: n === 1 ? 'Secret key' : `${n} secret keys`, text: many(() => secret(b, enc)), filename: 'secrets.txt', rows, notes: [strength(b * 8)] }];
    }
    const alphabet = buildAlphabet({
      lower: lower(),
      upper: upper(),
      digits: digits(),
      symbols: symbols(),
      noLookalikes: noLookalikes(),
      extra: extra(),
      exclude: exclude(),
    });
    const size = clampInt(length(), 1, 1024, 20);
    if (alphabet.length === 0) throw new Error('No characters are left to draw from. Switch on a set or type some in Also use.');
    const chars = [...alphabet].length;
    return [
      {
        label: n === 1 ? 'Random string' : `${n} random strings`,
        text: many(() => randomString(size, alphabet)),
        filename: 'random-strings.txt',
        rows,
        notes: [`${chars} possible characters. ${strength(entropyBits(chars, size))}`],
      },
    ];
  }

  const toggle = (label: string, get: () => boolean, set: (v: boolean) => void) => (
    <label class="flex items-center gap-3 text-sm text-fg">
      <Switch checked={get()} onChange={own(set)} />
      {label}
    </label>
  );

  const countField = () => (
    <Field id="random-count" label="How many" hint="From 1 to 100, one per line.">
      <input
        id="random-count"
        type="number"
        min="1"
        max="100"
        inputMode="numeric"
        value={count()}
        onInput={(e) => setCount(e.currentTarget.value)}
        aria-describedby="random-count-hint"
        class={inputClass}
      />
    </Field>
  );

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="random-string" preview={RandomStringPreview}>
        {copy.heroNote}
      </ToolHero>
      <GenerateTool id="random" generate={generate} footnote="Made on this device. Nothing is uploaded.">
        <CalcModes label="Preset" value={preset()} onChange={choosePreset} options={PRESETS} />
        <Show
          when={preset() !== 'secret'}
          fallback={
            <div class="grid gap-4 sm:grid-cols-3">
              <CalcSelect id="random-bytes" label="Bytes" value={bytes()} onChange={setBytes} options={BYTES} />
              <CalcSelect id="random-encoding" label="Write as" value={encoding()} onChange={setEncoding} options={ENCODINGS} />
              {countField()}
            </div>
          }
        >
          <div class="flex flex-wrap gap-x-6 gap-y-3">
            {toggle('Lowercase', lower, setLower)}
            {toggle('Uppercase', upper, setUpper)}
            {toggle('Digits', digits, setDigits)}
            {toggle('Symbols', symbols, setSymbols)}
            {toggle('Avoid lookalikes', noLookalikes, setNoLookalikes)}
          </div>
          <div class="grid gap-4 sm:grid-cols-2">
            <Field id="random-extra" label="Also use" hint="Extra characters, such as a space.">
              <input
                id="random-extra"
                type="text"
                value={extra()}
                onInput={(e) => {
                  setExtra(e.currentTarget.value);
                  setPreset('custom');
                }}
                spellcheck={false}
                aria-describedby="random-extra-hint"
                class={`${inputClass} font-mono`}
              />
            </Field>
            <Field id="random-exclude" label="Never use" hint="Characters a system will not accept.">
              <input
                id="random-exclude"
                type="text"
                value={exclude()}
                onInput={(e) => {
                  setExclude(e.currentTarget.value);
                  setPreset('custom');
                }}
                spellcheck={false}
                aria-describedby="random-exclude-hint"
                class={`${inputClass} font-mono`}
              />
            </Field>
            <Field id="random-length" label="Length" hint="Up to 1,024 characters.">
              <input
                id="random-length"
                type="number"
                min="1"
                max="1024"
                inputMode="numeric"
                value={length()}
                onInput={(e) => setLength(e.currentTarget.value)}
                aria-describedby="random-length-hint"
                class={inputClass}
              />
            </Field>
            {countField()}
          </div>
        </Show>
      </GenerateTool>
      <ToolContent route="random-string" copy={copy} />
    </main>
  );
}
