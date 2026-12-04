import { createSignal } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import TransformTool from '../../components/TransformTool';
import { Preview } from '../previews/smart-quotes';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { toCurlyQuotes, toStraightQuotes } from '@core/text/capped';
import copy from '../../catalogue/smart-quotes/copy';

type Target = 'straight' | 'curly';

/** Smart Quotes to Straight, and back (English only; see src/catalogue). */
export default function Tool() {
  useSeo('smart-quotes', copy);
  const [target, setTarget] = createSignal<Target>('straight');

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="smart-quotes" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <TransformTool
        id="smart-quotes"
        inputLabel="Text"
        outputLabel={target() === 'straight' ? 'With straight quotes' : 'With curly quotes'}
        placeholder="“It’s done,” she said."
        mono={false}
        transform={(s) => (target() === 'straight' ? toStraightQuotes(s) : toCurlyQuotes(s))}
        options={
          <SegmentedControl
            aria-label="Quotes you want"
            options={[
              { value: 'straight', label: 'Straight " \'' },
              { value: 'curly', label: 'Curly “ ” ‘ ’' },
            ]}
            value={target()}
            onChange={setTarget}
          />
        }
      />
      <ToolContent route="smart-quotes" copy={copy} />
    </main>
  );
}
