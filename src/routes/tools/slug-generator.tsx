import { createSignal } from 'solid-js';
import { SegmentedControl, Switch } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import TransformTool from '../../components/TransformTool';
import { SlugGeneratorPreview } from '../text-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { slugifyLines } from '@core/text/slug';
import copy from '../../catalogue/slug-generator/copy';

type Separator = '-' | '_' | '.';

/** Slug Generator: one slug per title (English only; see src/catalogue). */
export default function Tool() {
  useSeo('slug-generator', copy);
  const [separator, setSeparator] = createSignal<Separator>('-');
  const [keepCaps, setKeepCaps] = createSignal(false);
  const [maxLength, setMaxLength] = createSignal('');

  const max = () => {
    const n = Number.parseInt(maxLength(), 10);
    return Number.isFinite(n) && n > 0 ? n : undefined;
  };

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="slug-generator" preview={SlugGeneratorPreview}>
        {copy.heroNote}
      </ToolHero>
      <TransformTool
        id="slug-generator"
        inputLabel="Titles"
        outputLabel="Slugs"
        placeholder={'Crème Brûlée: 10 Tips & Tricks!\nDon’t Stop Me Now'}
        transform={(s) => slugifyLines(s, { separator: separator(), lowercase: !keepCaps(), maxLength: max() })}
        options={
          <>
            <SegmentedControl
              aria-label="Separator"
              options={[
                { value: '-', label: 'Hyphen' },
                { value: '_', label: 'Underscore' },
                { value: '.', label: 'Dot' },
              ]}
              value={separator()}
              onChange={setSeparator}
            />
            <label class="flex items-center gap-3 text-sm text-fg">
              <Switch checked={keepCaps()} onChange={setKeepCaps} />
              Keep capitals
            </label>
            <label class="flex items-center gap-2 text-sm text-fg">
              Max length
              <input
                type="text"
                inputmode="numeric"
                value={maxLength()}
                onInput={(e) => setMaxLength(e.currentTarget.value.replace(/\D/g, ''))}
                placeholder="None"
                autocomplete="off"
                class="min-h-11 w-20 rounded border border-border bg-bg px-3 font-mono text-sm text-fg"
              />
            </label>
          </>
        }
      />
      <ToolContent route="slug-generator" copy={copy} />
    </main>
  );
}
