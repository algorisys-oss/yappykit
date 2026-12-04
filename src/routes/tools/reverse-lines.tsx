import ToolHero from '../../components/ToolHero';
import TransformTool from '../../components/TransformTool';
import { Preview } from '../previews/reverse-lines';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { DEFAULT_LINE_OPTIONS, processLines } from '@core/text/lines';
import { checkLineInput, countLines, nLines } from '@core/text/line-tools';
import copy from '../../catalogue/reverse-lines/copy';

/** Reverse Lines (English only; see src/catalogue). */
export default function Tool() {
  useSeo('reverse-lines', copy);

  function reverse(text: string): string {
    checkLineInput(text);
    return processLines(text, { ...DEFAULT_LINE_OPTIONS, order: 'reverse' }).text;
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="reverse-lines" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <TransformTool
        id="reverse-lines"
        inputLabel="Text"
        outputLabel="Reversed"
        mono={false}
        placeholder={'first\nsecond\nthird'}
        transform={reverse}
        note={(input) => `Reversed ${nLines(countLines(input))}. The last line is now first.`}
      />
      <ToolContent route="reverse-lines" copy={copy} />
    </main>
  );
}
