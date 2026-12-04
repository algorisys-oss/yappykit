import { createSignal, Show } from 'solid-js';
import { SegmentedControl, Switch } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import TextTool from '../../components/TextTool';
import { Preview } from '../previews/binary-converter';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { decodeBinary, decodeOctal, encodeBinary, encodeOctal } from '@core/text/binary';
import copy from '../../catalogue/binary-converter/copy';

type Base = 'binary' | 'octal';

/** Text to Binary and Back, with octal on the same switch (English only; see src/catalogue). */
export default function Tool() {
  useSeo('binary-converter', copy);
  const [base, setBase] = createSignal<Base>('binary');
  const [spaced, setSpaced] = createSignal(true);

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="binary-converter" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <TextTool
        id="binary-converter"
        plainLabel="Text"
        codedLabel={base() === 'binary' ? 'Binary' : 'Octal'}
        encode={(s) => {
          const separator = spaced() ? ' ' : '';
          return base() === 'binary' ? encodeBinary(s, { separator }) : encodeOctal(s, { separator });
        }}
        decode={(s) => (base() === 'binary' ? decodeBinary(s) : decodeOctal(s))}
        options={(d) => (
          <>
            <SegmentedControl
              aria-label="Number system"
              options={[
                { value: 'binary', label: 'Binary' },
                { value: 'octal', label: 'Octal' },
              ]}
              value={base()}
              onChange={setBase}
            />
            <Show when={d === 'encode'}>
              <label class="flex items-center gap-3 text-sm text-fg">
                <Switch checked={spaced()} onChange={setSpaced} />
                Space between bytes
              </label>
            </Show>
          </>
        )}
      />
      <ToolContent route="binary-converter" copy={copy} />
    </main>
  );
}
