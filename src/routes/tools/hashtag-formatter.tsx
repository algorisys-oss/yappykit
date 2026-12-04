import { createSignal } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import TransformTool from '../../components/TransformTool';
import { Preview } from '../previews/hashtag-formatter';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { makeHashtags, type HashtagOptions } from '@core/social/hashtags';
import copy from '../../catalogue/hashtag-formatter/copy';

const n = (v: number) => v.toLocaleString('en');

/** Hashtag Formatter (English only; see src/catalogue). */
export default function Tool() {
  useSeo('hashtag-formatter', copy);
  const [split, setSplit] = createSignal<HashtagOptions['split']>('phrase');
  const [style, setStyle] = createSignal<HashtagOptions['style']>('camel');
  const [join, setJoin] = createSignal<'space' | 'line'>('space');

  const run = (text: string) => makeHashtags(text, { split: split(), style: style() });

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="hashtag-formatter" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <TransformTool
        id="hashtag-formatter"
        inputLabel="Words or phrases"
        outputLabel="Hashtags"
        placeholder={'summer sale\nbeach day, sunset'}
        mono={false}
        options={
          <>
            <SegmentedControl
              aria-label="Make"
              options={[
                { value: 'phrase', label: 'A tag per line or comma' },
                { value: 'word', label: 'A tag per word' },
              ]}
              value={split()}
              onChange={setSplit}
            />
            <SegmentedControl
              aria-label="Style"
              options={[
                { value: 'camel', label: 'CamelCase' },
                { value: 'lower', label: 'lowercase' },
                { value: 'keep', label: 'As typed' },
              ]}
              value={style()}
              onChange={setStyle}
            />
            <SegmentedControl
              aria-label="Separate with"
              options={[
                { value: 'space', label: 'Spaces' },
                { value: 'line', label: 'New lines' },
              ]}
              value={join()}
              onChange={setJoin}
            />
          </>
        }
        transform={(text) => {
          const r = run(text);
          if (r.tags.length === 0 && r.skipped.length > 0) {
            throw new Error('None of these has a letter in it. Networks do not link a tag made only of numbers, such as #2024, so there is nothing to make.');
          }
          return r.tags.join(join() === 'space' ? ' ' : '\n');
        }}
        note={(input) => {
          const r = run(input);
          const parts = [`${n(r.tags.length)} ${r.tags.length === 1 ? 'hashtag' : 'hashtags'}`];
          if (r.repeats) parts.push(`${n(r.repeats)} ${r.repeats === 1 ? 'repeat' : 'repeats'} left out`);
          if (r.skipped.length) parts.push(`skipped ${r.skipped.map((s) => `"${s}"`).join(', ')} (no letters)`);
          return `${parts.join(', ')}.`;
        }}
      />
      <ToolContent route="hashtag-formatter" copy={copy} />
    </main>
  );
}
