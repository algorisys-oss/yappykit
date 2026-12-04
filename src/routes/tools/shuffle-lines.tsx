import { createSignal } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import TransformTool from '../../components/TransformTool';
import { Preview } from '../previews/shuffle-lines';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { DEFAULT_LINE_OPTIONS, processLines } from '@core/text/lines';
import { checkLineInput, countLines, movedLines, nLines } from '@core/text/line-tools';
import copy from '../../catalogue/shuffle-lines/copy';

/** Shuffle Lines (English only; see src/catalogue). */
export default function Tool() {
  useSeo('shuffle-lines', copy);
  // Reading this inside the transform makes the button deal a fresh order.
  const [round, setRound] = createSignal(0);

  function shuffle(text: string): string {
    round();
    checkLineInput(text);
    return processLines(text, { ...DEFAULT_LINE_OPTIONS, order: 'shuffle' }).text;
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="shuffle-lines" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <TransformTool
        id="shuffle-lines"
        inputLabel="Text"
        outputLabel="Shuffled"
        mono={false}
        placeholder={'Ana\nBen\nCleo\nDev'}
        transform={shuffle}
        note={(input, output) =>
          `Shuffled ${nLines(countLines(input))}. ${nLines(movedLines(input, output))} changed place.`
        }
        options={<Button onClick={() => setRound((n) => n + 1)}>Shuffle again</Button>}
      />
      <ToolContent route="shuffle-lines" copy={copy} />
    </main>
  );
}
