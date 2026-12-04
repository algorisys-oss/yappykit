import { createSignal, For, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { SegmentedControl } from '../../lib/zen';
import { NumberBaseConverterPreview } from '../tool-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { bitLength, formatInBase, parseInBase } from '@core/numbase/numbase';
import copy from '../../catalogue/number-base-converter/copy';

type Preset = '2' | '8' | '10' | '16' | 'other';

const BASES = Array.from({ length: 35 }, (_, i) => i + 2);
const selectClass = 'min-h-11 rounded border border-border bg-bg px-2 text-sm text-fg';

/** Number Base Converter (English only; see src/catalogue). */
export default function Tool() {
  useSeo('number-base-converter', copy);
  const [input, setInput] = createSignal('255');
  const [preset, setPreset] = createSignal<Preset>('10');
  const [otherBase, setOtherBase] = createSignal(36);
  const [extraBase, setExtraBase] = createSignal(36);

  const fromBase = () => (preset() === 'other' ? otherBase() : Number(preset()));

  function compute(): CalcSection[] | null {
    if (input().trim() === '') return null;
    const n = parseInBase(input(), fromBase());
    const bits = bitLength(n);
    return [
      {
        rows: [
          { label: 'Binary', value: formatInBase(n, 2), hint: `${bits} ${bits === 1 ? 'bit' : 'bits'}` },
          { label: 'Octal', value: formatInBase(n, 8) },
          { label: 'Decimal', value: formatInBase(n, 10), hint: n.toLocaleString('en') },
          { label: 'Hexadecimal', value: formatInBase(n, 16) },
          { label: `Base ${extraBase()}`, value: formatInBase(n, extraBase()) },
        ],
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="number-base-converter" preview={NumberBaseConverterPreview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="numbase" compute={compute} empty="Type a number to convert it.">
        <CalcField
          id="numbase-input"
          label="Number"
          value={input()}
          onInput={setInput}
          placeholder="255"
          hint="Any size. Spaces and underscores are ignored, and 0x, 0b and 0o prefixes are fine."
        />
        <div class="flex flex-wrap items-center gap-3">
          <span class="text-sm font-medium">The number is in</span>
          <SegmentedControl
            aria-label="The number is in"
            options={[
              { value: '2', label: 'Binary' },
              { value: '8', label: 'Octal' },
              { value: '10', label: 'Decimal' },
              { value: '16', label: 'Hex' },
              { value: 'other', label: 'Other' },
            ]}
            value={preset()}
            onChange={setPreset}
          />
          <Show when={preset() === 'other'}>
            <label class="flex items-center gap-2 text-sm">
              Base
              <select class={selectClass} value={otherBase()} onChange={(e) => setOtherBase(Number(e.currentTarget.value))}>
                <For each={BASES}>{(b) => <option value={b}>{b}</option>}</For>
              </select>
            </label>
          </Show>
        </div>
        <label class="flex items-center gap-2 text-sm">
          Also show it in base
          <select class={selectClass} value={extraBase()} onChange={(e) => setExtraBase(Number(e.currentTarget.value))}>
            <For each={BASES}>{(b) => <option value={b}>{b}</option>}</For>
          </select>
        </label>
      </CalcTool>
      <ToolContent route="number-base-converter" copy={copy} />
    </main>
  );
}
