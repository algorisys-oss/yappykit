import { createSignal } from 'solid-js';
import { Switch } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import GenerateTool, { Field, clampInt, inputClass, type GeneratedOutput } from '../../components/GenerateTool';
import { CalcModes } from '../../components/CalcExtras';
import { UuidPreview } from '../generate-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { createUuidV7, formatUuid, uuidV4 } from '@core/generate/uuid';
import copy from '../../catalogue/uuid-generator/copy';

const VERSIONS = [
  { value: 'v4', label: 'v4 (random)' },
  { value: 'v7', label: 'v7 (time-ordered)' },
] as const;

/** UUID Generator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('uuid-generator', copy);
  const [version, setVersion] = createSignal<'v4' | 'v7'>('v4');
  const [count, setCount] = createSignal('5');
  const [uppercase, setUppercase] = createSignal(false);
  const [hyphens, setHyphens] = createSignal(true);
  const [braces, setBraces] = createSignal(false);

  // One v7 generator for the page's life, so every list it makes, across
  // regenerations, keeps sorting after the one before.
  const nextV7 = createUuidV7();
  // The raw IDs are kept until the version, the count or Regenerate changes,
  // so the format switches reshape the same IDs instead of replacing them.
  let made = { key: '', ids: [] as string[] };

  function generate(round: number): GeneratedOutput[] {
    const v = version();
    const n = clampInt(count(), 1, 1000, 5);
    const f = { uppercase: uppercase(), hyphens: hyphens(), braces: braces() };
    const key = `${round}|${v}|${n}`;
    if (made.key !== key) made = { key, ids: Array.from({ length: n }, () => (v === 'v7' ? nextV7() : uuidV4())) };
    const text = made.ids.map((id) => formatUuid(id, f)).join('\n');
    return [{ label: n === 1 ? 'UUID' : `${n} UUIDs`, text, filename: 'uuids.txt', rows: n === 1 ? 1 : Math.min(n, 12) }];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="uuid-generator" preview={UuidPreview}>
        {copy.heroNote}
      </ToolHero>
      <GenerateTool id="uuid" generate={generate} footnote="Made on this device. Nothing is uploaded.">
        <CalcModes label="Version" value={version()} onChange={setVersion} options={VERSIONS} />
        <Field id="uuid-count" label="How many" hint="From 1 to 1,000, one per line.">
          <input
            id="uuid-count"
            type="number"
            min="1"
            max="1000"
            inputMode="numeric"
            value={count()}
            onInput={(e) => setCount(e.currentTarget.value)}
            aria-describedby="uuid-count-hint"
            class={inputClass}
          />
        </Field>
        <div class="flex flex-wrap gap-x-6 gap-y-3">
          <label class="flex items-center gap-3 text-sm text-fg">
            <Switch checked={uppercase()} onChange={setUppercase} />
            Uppercase
          </label>
          <label class="flex items-center gap-3 text-sm text-fg">
            <Switch checked={hyphens()} onChange={setHyphens} />
            Hyphens
          </label>
          <label class="flex items-center gap-3 text-sm text-fg">
            <Switch checked={braces()} onChange={setBraces} />
            Braces {'{}'}
          </label>
        </div>
      </GenerateTool>
      <ToolContent route="uuid-generator" copy={copy} />
    </main>
  );
}
