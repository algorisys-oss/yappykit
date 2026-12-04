import { createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import GenerateTool, { Field, Gate, clampInt, inputClass, type GeneratedOutput } from '../../components/GenerateTool';
import { CalcModes } from '../../components/CalcExtras';
import { Preview } from '../previews/pin-generator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { PIN_MAX, PIN_MIN, generatePin, pinBits, pinPatterns } from '@core/generate/pin';
import copy from '../../catalogue/pin-generator/copy';

type Size = '4' | '6' | '8' | 'other';

const SIZES: ReadonlyArray<{ value: Size; label: string }> = [
  { value: '4', label: '4 digits' },
  { value: '6', label: '6 digits' },
  { value: '8', label: '8 digits' },
  { value: 'other', label: 'Other length' },
];

/**
 * PIN Generator (English only; see src/catalogue). A guessable-looking PIN is
 * pointed out, never silently redrawn: it is exactly as likely as any other,
 * and quietly skipping some would make the PINs shown less random, not more.
 */
export default function Tool() {
  useSeo('pin-generator', copy);
  const [size, setSize] = createSignal<Size>('4');
  const [other, setOther] = createSignal('5');

  function generate(): GeneratedOutput[] {
    const s = size();
    const length = s === 'other' ? clampInt(other(), PIN_MIN, PIN_MAX, 5) : Number(s);
    const pin = generatePin(length);
    const possible = (10 ** length).toLocaleString('en');
    const notes = [`One of ${possible} possible PINs, all equally likely: ${pinBits(length).toFixed(1)} bits.`];
    const found = pinPatterns(pin);
    if (found.length > 0) {
      notes.push(
        `Worth a second draw. ${found.map((p) => p.note).join(' ')} It is as random as any other PIN, but people guessing try these first. Press New PIN for another.`,
      );
    }
    return [{ label: 'PIN', text: pin, rows: 1, notes }];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="pin-generator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <Gate tool="pin-generator">
        <GenerateTool
          id="pin"
          generate={generate}
          regenerateLabel="New PIN"
          footnote="Made on this device with its secure random generator. Nothing is uploaded or kept."
        >
          <CalcModes label="How long?" value={size()} onChange={setSize} options={SIZES} />
          <Show when={size() === 'other'}>
            <Field id="pin-length" label="Digits" hint={`From ${PIN_MIN} to ${PIN_MAX}. Use the length the lock or card asks for.`}>
              <input
                id="pin-length"
                type="number"
                min={PIN_MIN}
                max={PIN_MAX}
                inputMode="numeric"
                value={other()}
                onInput={(e) => setOther(e.currentTarget.value)}
                aria-describedby="pin-length-hint"
                class={`${inputClass} sm:max-w-40`}
              />
            </Field>
          </Show>
        </GenerateTool>
      </Gate>
      <ToolContent route="pin-generator" copy={copy} />
    </main>
  );
}
