import { createSignal } from 'solid-js';
import { SegmentedControl, Switch } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import TransformTool from '../../components/TransformTool';
import { Preview } from '../previews/caption-formatter';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { formatCaption, type BlankFiller } from '@core/social/caption';
import copy from '../../catalogue/caption-formatter/copy';

const n = (v: number) => v.toLocaleString('en');

/** Caption Formatter (English only; see src/catalogue). Also serves line-break-formatter. */
export default function Tool() {
  useSeo('caption-formatter', copy);
  const [filler, setFiller] = createSignal<BlankFiller>('invisible');
  const [toEnd, setToEnd] = createSignal(true);

  const run = (text: string) => formatCaption(text, { filler: filler(), hashtagsToEnd: toEnd() });

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="caption-formatter" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <TransformTool
        id="caption-formatter"
        inputLabel="Caption"
        outputLabel="Ready to paste"
        placeholder={'First paragraph.\n\nSecond paragraph. #travel #food'}
        mono={false}
        options={
          <>
            <SegmentedControl
              aria-label="Keep blank lines with"
              options={[
                { value: 'invisible', label: 'An invisible character' },
                { value: 'dot', label: 'A dot' },
                { value: 'none', label: 'Nothing' },
              ]}
              value={filler()}
              onChange={setFiller}
            />
            <label class="flex items-center gap-3 text-sm text-fg">
              <Switch checked={toEnd()} onChange={setToEnd} aria-label="Move hashtags to the end" />
              Move hashtags to the end
            </label>
          </>
        }
        transform={(text) => run(text).text}
        note={(input) => {
          const r = run(input);
          const kept = `${n(r.blankLines)} blank ${r.blankLines === 1 ? 'line' : 'lines'} kept`;
          const moved = toEnd() ? `, ${n(r.moved)} ${r.moved === 1 ? 'hashtag' : 'hashtags'} moved to the end` : '';
          const how = filler() === 'invisible' ? ' Each blank line holds an invisible character (U+2800), so the app cannot drop it.' : '';
          return `${kept}${moved}.${how}`;
        }}
      />
      <ToolContent route="caption-formatter" copy={copy} />
    </main>
  );
}
