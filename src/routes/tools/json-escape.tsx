import { createSignal } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import TransformTool from '../../components/TransformTool';
import { Preview } from '../previews/json-escape';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { escapeJsonString } from '@core/json/escape';
import copy from '../../catalogue/json-escape/copy';

/** JSON Escape (English only; see src/catalogue). */
export default function Tool() {
  useSeo('json-escape', copy);
  const [quotes, setQuotes] = createSignal<'yes' | 'no'>('yes');
  const [ascii, setAscii] = createSignal<'keep' | 'escape'>('keep');

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="json-escape" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <TransformTool
        id="json-escape"
        inputLabel="Your text"
        outputLabel="JSON string"
        placeholder={'She said "hi"\nC:\\Users\\ada'}
        transform={(text) => escapeJsonString(text, { quotes: quotes() === 'yes', ascii: ascii() === 'escape' })}
        extension="txt"
        options={
          <>
            <div class="flex flex-wrap items-center gap-3">
              <span class="text-sm font-medium">Surrounding quotes</span>
              <SegmentedControl
                aria-label="Surrounding quotes"
                options={[
                  { value: 'yes', label: 'Add them' },
                  { value: 'no', label: 'Leave out' },
                ]}
                value={quotes()}
                onChange={setQuotes}
              />
            </div>
            <div class="flex flex-wrap items-center gap-3">
              <span class="text-sm font-medium">Accents and emoji</span>
              <SegmentedControl
                aria-label="Accents and emoji"
                options={[
                  { value: 'keep', label: 'Keep as written' },
                  { value: 'escape', label: 'As \\u escapes' },
                ]}
                value={ascii()}
                onChange={setAscii}
              />
            </div>
          </>
        }
      />
      <ToolContent route="json-escape" copy={copy} />
    </main>
  );
}
