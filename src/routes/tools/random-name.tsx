import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import GenerateTool, { Gate, type GeneratedOutput } from '../../components/GenerateTool';
import { CalcField } from '../../components/CalcTool';
import { CalcModes } from '../../components/CalcExtras';
import { Preview } from '../previews/random-name';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseNumber } from '@core/calc/number';
import { MAX_NAMES, generateNames, type NameStyle } from '@core/generate/names';
import copy from '../../catalogue/random-name/copy';

const STYLES: ReadonlyArray<{ value: NameStyle; label: string }> = [
  { value: 'full', label: 'Full names' },
  { value: 'first', label: 'First names' },
  { value: 'username', label: 'Usernames' },
];

const NOUN: Record<NameStyle, [string, string]> = {
  full: ['full name', 'full names'],
  first: ['first name', 'first names'],
  username: ['username', 'usernames'],
};

const HOW: Record<NameStyle, string> = {
  full: 'A first name and a last name from built-in lists of 100 each, drawn from many languages.',
  first: 'From a built-in list of 100 first names, drawn from many languages.',
  username: 'An adjective, an animal and two digits, joined with an underscore.',
};

/** Random Name Generator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('random-name', copy);
  const [style, setStyle] = createSignal<NameStyle>('full');
  const [count, setCount] = createSignal('10');

  function generate(): GeneratedOutput[] {
    const s = style();
    const n = parseNumber(count(), 'How many', { integer: true, min: 1, max: MAX_NAMES });
    return [
      {
        label: `${n} ${NOUN[s][n === 1 ? 0 : 1]}`,
        text: generateNames(s, n).join('\n'),
        filename: n === 1 ? undefined : 'names.txt',
        rows: n === 1 ? 1 : Math.min(n, 12),
        notes: [HOW[s], 'No name repeats within one batch.'],
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="random-name" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <Gate tool="random-name">
        <GenerateTool id="random-name" generate={generate} regenerateLabel="New names" footnote="Made on this device. Nothing is uploaded.">
          <CalcModes label="What kind of name" value={style()} onChange={setStyle} options={STYLES} />
          <div class="sm:max-w-48">
            <CalcField id="random-name-count" label="How many" value={count()} onInput={setCount} inputMode="numeric" hint={`Up to ${MAX_NAMES}.`} />
          </div>
        </GenerateTool>
      </Gate>
      <ToolContent route="random-name" copy={copy} />
    </main>
  );
}
