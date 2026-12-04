import { createSignal } from 'solid-js';
import { Switch } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import GenerateTool, { Gate, type GeneratedOutput } from '../../components/GenerateTool';
import { CalcField } from '../../components/CalcTool';
import { Preview } from '../previews/random-picker';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseNumber } from '@core/calc/number';
import { MAX_ITEMS, parseItems, pickItems } from '@core/generate/pick';
import copy from '../../catalogue/random-picker/copy';

const EXAMPLE = ['Ana', 'Ben', 'Chidi', 'Dara', 'Elif', 'Femi', 'Greta', 'Hugo'].join('\n');

/** Random Picker (English only; see src/catalogue). */
export default function Tool() {
  useSeo('random-picker', copy);
  const [text, setText] = createSignal(EXAMPLE);
  const [count, setCount] = createSignal('1');
  const [dedupe, setDedupe] = createSignal(true);

  function generate(): GeneratedOutput[] {
    const items = parseItems(text(), { dedupe: dedupe() });
    const n = parseNumber(count(), 'How many to pick', { integer: true, min: 1 });
    const picks = pickItems(items, n);
    const whole = n === items.length && n > 1;
    const note = `${n.toLocaleString('en')} ${n === 1 ? 'pick' : 'picks'} from ${items.length.toLocaleString('en')} ${items.length === 1 ? 'entry' : 'entries'}, each equally likely, none picked twice.`;
    return [
      {
        label: n === 1 ? 'Picked' : whole ? 'The whole list, shuffled' : `${n.toLocaleString('en')} picks, in the order drawn`,
        text: n === 1 ? picks[0]! : picks.map((p, i) => `${i + 1}. ${p}`).join('\n'),
        filename: n === 1 ? undefined : 'picks.txt',
        rows: n === 1 ? 1 : Math.min(n, 12),
        notes: [note],
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="random-picker" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <Gate tool="random-picker">
        <GenerateTool
          id="random-picker"
          generate={generate}
          regenerateLabel="Pick again"
          footnote="Picked on this device with its secure random generator. The list is not uploaded."
        >
          <div>
            <label class="mb-1 block text-sm font-medium" for="random-picker-entries">
              Entries
            </label>
            <textarea
              id="random-picker-entries"
              value={text()}
              onInput={(e) => setText(e.currentTarget.value)}
              spellcheck={false}
              aria-describedby="random-picker-entries-hint"
              class="box-border h-40 w-full rounded border border-border bg-bg p-3 text-sm text-fg"
            />
            <p id="random-picker-entries-hint" class="mt-1 text-xs text-muted">
              One per line, or separated by commas on a single line. Up to {MAX_ITEMS.toLocaleString('en')}.
            </p>
          </div>
          <div class="grid items-end gap-4 sm:grid-cols-2">
            <CalcField
              id="random-picker-count"
              label="How many to pick"
              value={count()}
              onInput={setCount}
              inputMode="numeric"
              hint="Ask for the whole list to shuffle it."
            />
            <label class="flex min-h-11 items-center gap-3 text-sm text-fg">
              <Switch checked={dedupe()} onChange={setDedupe} />
              Count repeated entries once
            </label>
          </div>
        </GenerateTool>
      </Gate>
      <ToolContent route="random-picker" copy={copy} />
    </main>
  );
}
