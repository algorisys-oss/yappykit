import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import GenerateTool, { Field, Gate, clampInt, inputClass, type GeneratedOutput } from '../../components/GenerateTool';
import { CalcModes } from '../../components/CalcExtras';
import { CheckField } from '../../components/DesignControls';
import { Preview } from '../previews/lorem-ipsum';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { LOREM_LIMITS, lorem, loremOutput, type LoremFormat, type LoremUnit } from '@core/generate/lorem';
import copy from '../../catalogue/lorem-ipsum/copy';

const UNITS: ReadonlyArray<{ value: LoremUnit; label: string }> = [
  { value: 'paragraphs', label: 'Paragraphs' },
  { value: 'sentences', label: 'Sentences' },
  { value: 'words', label: 'Words' },
  { value: 'items', label: 'List items' },
];

const FORMATS: ReadonlyArray<{ value: LoremFormat; label: string }> = [
  { value: 'plain', label: 'Plain text' },
  { value: 'html', label: 'HTML' },
];

const DEFAULTS: Record<LoremUnit, number> = { paragraphs: 3, sentences: 5, words: 50, items: 5 };

/** Lorem Ipsum Generator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('lorem-ipsum', copy);
  const [unit, setUnit] = createSignal<LoremUnit>('paragraphs');
  const [count, setCount] = createSignal(String(DEFAULTS.paragraphs));
  const [format, setFormat] = createSignal<LoremFormat>('plain');
  const [classic, setClassic] = createSignal(true);

  function chooseUnit(u: LoremUnit) {
    setUnit(u);
    setCount(String(DEFAULTS[u]));
  }

  function generate(): GeneratedOutput[] {
    const u = unit();
    const n = clampInt(count(), 1, LOREM_LIMITS[u], DEFAULTS[u]);
    const f = format();
    const text = loremOutput(lorem(u, n, classic()), u, f);
    const words = text.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
    return [
      {
        label: f === 'html' ? 'Placeholder HTML' : 'Placeholder text',
        text,
        rows: 12,
        filename: f === 'html' ? 'lorem-ipsum.html' : 'lorem-ipsum.txt',
        mime: f === 'html' ? 'text/html;charset=utf-8' : undefined,
        notes: [`${n.toLocaleString('en')} ${n === 1 ? u.replace(/s$/, '').replace('item', 'list item') : u === 'items' ? 'list items' : u}, ${words.toLocaleString('en')} words.`],
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="lorem-ipsum" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <Gate tool="lorem-ipsum">
        <GenerateTool id="lorem" generate={generate} regenerateLabel="New text">
          <CalcModes label="What to make" value={unit()} onChange={chooseUnit} options={UNITS} />
          <div class="sm:max-w-48">
            <Field id="lorem-count" label="How many" hint={`Up to ${LOREM_LIMITS[unit()].toLocaleString('en')}.`}>
              <input
                id="lorem-count"
                type="text"
                inputmode="numeric"
                value={count()}
                onInput={(e) => setCount(e.currentTarget.value)}
                aria-describedby="lorem-count-hint"
                class={inputClass}
              />
            </Field>
          </div>
          <CalcModes label="Output" value={format()} onChange={setFormat} options={FORMATS} />
          <CheckField id="lorem-classic" label='Start with "Lorem ipsum dolor sit amet"' checked={classic()} onChange={setClassic} />
        </GenerateTool>
      </Gate>
      <ToolContent route="lorem-ipsum" copy={copy} />
    </main>
  );
}
