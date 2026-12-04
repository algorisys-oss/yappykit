import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CalcTable } from '../../components/CalcExtras';
import { Preview } from '../previews/roman-numerals';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { convertRoman } from '@core/maths/roman-convert';
import copy from '../../catalogue/roman-numerals/copy';

const LETTERS = [
  ['I', '1'],
  ['V', '5'],
  ['X', '10'],
  ['L', '50'],
  ['C', '100'],
  ['D', '500'],
  ['M', '1,000'],
] as const;

/** Roman Numeral Converter, both ways in one box (English only; see src/catalogue). */
export default function Tool() {
  useSeo('roman-numerals', copy);
  const [text, setText] = createSignal('2024');

  function compute(): CalcSection[] | null {
    if (text().trim() === '') return null;
    const r = convertRoman(text());
    const answer = r.direction === 'to-roman' ? { label: 'Roman numeral', value: r.roman } : { label: 'Number', value: r.number.toLocaleString('en') };
    return [
      {
        rows: [
          answer,
          { label: 'How it adds up', value: r.parts.map(([s, v]) => `${s} (${v.toLocaleString('en')})`).join(' + ') },
        ],
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="roman-numerals" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="roman" compute={compute} empty="Type a number from 1 to 3999, or a numeral such as XIV.">
        <CalcField
          id="roman-input"
          label="Number or Roman numeral"
          value={text()}
          onInput={setText}
          hint="Digits become a numeral; letters become a number."
        />
      </CalcTool>
      <CalcTable id="roman-letters" caption="The seven letters" headers={['Letter', 'Value']} rows={LETTERS} />
      <ToolContent route="roman-numerals" copy={copy} />
    </main>
  );
}
