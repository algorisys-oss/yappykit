import { createSignal } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import TransformTool from '../../components/TransformTool';
import { Preview } from '../previews/trim-whitespace';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { checkLineInput, countLines, movedLines, nLines, trimLines } from '@core/text/line-tools';
import copy from '../../catalogue/trim-whitespace/copy';

type Ends = 'both' | 'start' | 'end';

/** Trim Whitespace (English only; see src/catalogue). */
export default function Tool() {
  useSeo('trim-whitespace', copy);
  const [ends, setEnds] = createSignal<Ends>('both');

  function trim(text: string): string {
    checkLineInput(text);
    return trimLines(text, ends());
  }

  function note(input: string, output: string): string {
    const total = countLines(input);
    // A trim never adds or removes a line, so the lines that differ in place are the trimmed ones.
    const n = movedLines(input, output);
    return n ? `Trimmed ${n.toLocaleString('en')} of ${nLines(total)}.` : `Nothing to trim in ${nLines(total)}.`;
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="trim-whitespace" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <TransformTool
        id="trim-whitespace"
        inputLabel="Text"
        outputLabel="Trimmed"
        placeholder={'   indented line\ntrailing spaces    '}
        transform={trim}
        note={note}
        options={
          <SegmentedControl
            aria-label="Which ends to trim"
            options={[
              { value: 'both', label: 'Both ends' },
              { value: 'start', label: 'Start only' },
              { value: 'end', label: 'End only' },
            ]}
            value={ends()}
            onChange={setEnds}
          />
        }
      />
      <ToolContent route="trim-whitespace" copy={copy} />
    </main>
  );
}
