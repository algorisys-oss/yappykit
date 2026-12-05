import { createSignal } from 'solid-js';
import PdfStampTool, { Choice } from '../../components/PdfStampTool';
import { TextField } from '../../components/DesignControls';
import { Preview } from '../previews/pdf-watermark';
import copy from '../../catalogue/pdf-watermark/copy';

/**
 * Watermark a PDF (English only; see src/catalogue). The choices are named for
 * the result the visitor wants ("Faint", "Fill the page"), not for an opacity
 * or a point size; the numbers follow from them.
 */
const MAX_TEXT = 40;
const WORDS = ['DRAFT', 'CONFIDENTIAL', 'COPY', 'SAMPLE', 'DO NOT COPY'];

const STRENGTHS = [
  { value: 'faint', label: 'Faint', opacity: 0.15, hint: 'Easy to read the page through it. Shows clearly on a screen, lightly on paper.' },
  { value: 'clear', label: 'Clear', opacity: 0.3, hint: 'Plain to see on screen and on paper; the text underneath still reads.' },
  { value: 'strong', label: 'Strong', opacity: 0.5, hint: 'Hard to miss, and it starts to get in the way of reading.' },
] as const;

const SIZES = [
  { value: 'fill', label: 'Fill the page', share: 0.85 },
  { value: 'half', label: 'Half the page', share: 0.5 },
  { value: 'small', label: 'Small, in the middle', share: 0.28 },
] as const;

type Strength = (typeof STRENGTHS)[number]['value'];
type SizeKey = (typeof SIZES)[number]['value'];

export default function Tool() {
  const [text, setText] = createSignal('DRAFT');
  const [diagonal, setDiagonal] = createSignal<'diagonal' | 'straight'>('diagonal');
  const [strength, setStrength] = createSignal<Strength>('clear');
  const [size, setSize] = createSignal<SizeKey>('fill');

  const strengthOf = () => STRENGTHS.find((s) => s.value === strength())!;
  const problem = () => {
    if (text().trim() === '') return 'Type the watermark text, or pick one of the words above.';
    if (text().length > MAX_TEXT) return `Keep the watermark to ${MAX_TEXT} characters, one line.`;
    return '';
  };

  return (
    <PdfStampTool
      tool="pdf-watermark"
      copy={copy}
      preview={Preview}
      suffix="watermark"
      texts={() => [text()]}
      controls={() => (
        <>
          <Choice legend="Common words" options={WORDS.map((w) => ({ value: w, label: w }))} value={text()} onChange={setText} />
          <TextField id="watermark-text" label="Watermark text" value={text()} onInput={setText} />
          <Choice
            legend="Direction"
            options={[
              { value: 'diagonal', label: 'Diagonal' },
              { value: 'straight', label: 'Straight across' },
            ]}
            value={diagonal()}
            onChange={setDiagonal}
          />
          <Choice legend="Size" options={SIZES} value={size()} onChange={setSize} />
          <Choice legend="Strength" options={STRENGTHS} value={strength()} onChange={setStrength} hint={strengthOf().hint} />
        </>
      )}
      job={() =>
        problem() || {
          kind: 'watermark',
          text: text(),
          diagonal: diagonal() === 'diagonal',
          opacity: strengthOf().opacity,
          share: SIZES.find((s) => s.value === size())!.share,
        }
      }
      summary={(doc) =>
        problem()
          ? null
          : `Grey "${text().trim()}", ${diagonal() === 'diagonal' ? 'corner to corner' : 'straight across'}, at ${Math.round(strengthOf().opacity * 100)}% strength on ${doc.pageCount === 1 ? 'the page' : `all ${doc.pageCount} pages`}.`
      }
      note="A watermark is text drawn on top of each page. It marks the file, but it is not protection: anyone with a PDF editor can select it and delete it."
    />
  );
}
