import { createSignal, Show } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import CssGenTool from '../../components/CssGenTool';
import { NumberField, RangeField, SelectField } from '../../components/DesignControls';
import { Preview } from '../previews/type-scale';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { cssNumber } from '@core/css/length';
import { escapeHtml } from '@core/css/escape';
import { nearestPreset, ratioToReach, typeScale, typeScaleCss, TYPE_RATIOS, type TypeStep } from '@core/css/type-scale';
import copy from '../../catalogue/type-scale/copy';

type How = 'preset' | 'fit';

const RATIO_OPTIONS = TYPE_RATIOS.map((r) => ({ value: String(r.ratio), label: `${r.ratio}, ${r.name}` }));

/** Type Scale (English only; see src/catalogue). */
export default function Tool() {
  useSeo('type-scale', copy);
  const [how, setHow] = createSignal<How>('preset');
  const [base, setBase] = createSignal(16);
  const [preset, setPreset] = createSignal('1.25');
  const [largest, setLargest] = createSignal(48);
  const [up, setUp] = createSignal(5);
  const [down, setDown] = createSignal(2);
  const [unit, setUnit] = createSignal<'rem' | 'px'>('rem');
  const [root, setRoot] = createSignal(16);
  const [sample, setSample] = createSignal('The quick brown fox');

  /** The scale, or the message to show in its place. Out-of-range input is explained, not thrown at the page. */
  const result = (): { steps: TypeStep[]; ratio: number } | { error: string } => {
    try {
      if (!(root() > 0)) throw new Error('The root font size must be more than zero.');
      const u = Math.max(1, Math.min(10, Math.round(up())));
      const d = Math.max(0, Math.min(6, Math.round(down())));
      const ratio = how() === 'fit' ? ratioToReach(base(), largest(), u) : Number(preset());
      return { steps: typeScale({ base: base(), ratio, up: u, down: d }), ratio };
    } catch (err) {
      return { error: (err as Error).message };
    }
  };

  const code = () => {
    const r = result();
    return 'error' in r ? `/* ${r.error} */` : typeScaleCss(r.steps, unit(), root());
  };

  const previewHtml = () => {
    const r = result();
    if ('error' in r) return `<p class="err">${escapeHtml(r.error)}</p>`;
    const text = escapeHtml(sample() || 'Sample');
    return (
      '<div class="list">' +
      [...r.steps]
        .reverse()
        .map((s) => `<div class="row"><span class="tag">${s.name} ${cssNumber(s.px, 2)}px</span><span class="s" style="font-size:${s.px}px">${text}</span></div>`)
        .join('') +
      '</div>'
    );
  };

  const fitNote = () => {
    const r = result();
    if ('error' in r || how() !== 'fit') return '';
    const p = nearestPreset(r.ratio);
    return `That takes a ratio of ${cssNumber(r.ratio)}. The nearest preset is ${p.ratio}, ${p.name.toLowerCase()}.`;
  };

  return (
    <main class="mx-auto max-w-5xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="type-scale" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CssGenTool
        id="type-scale"
        code={code}
        stageHeight="26rem"
        preview={() => ({
          html: previewHtml(),
          css:
            '.stage{align-items:flex-start;justify-content:flex-start;overflow:auto;}' +
            '.list{width:100%;}' +
            '.row{display:flex;align-items:baseline;gap:12px;padding:4px 0;border-bottom:1px solid rgba(127,127,127,.25);}' +
            '.tag{flex:0 0 7.5em;font:12px ui-monospace,monospace;opacity:.7;}' +
            '.s{line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}' +
            '.err{font-size:14px;}',
        })}
        previewControls={
          <div>
            <label class="mb-1 block text-sm font-medium" for="type-scale-sample">
              Sample text
            </label>
            <input
              id="type-scale-sample"
              type="text"
              value={sample()}
              maxLength={80}
              onInput={(e) => setSample(e.currentTarget.value)}
              class="min-h-11 box-border w-full rounded border border-border bg-bg px-3 text-sm text-fg"
            />
          </div>
        }
      >
        <NumberField id="type-scale-base" label="Body text size" unit="px" value={base()} min={1} onChange={setBase} />
        <div>
          <p class="mb-1 text-sm font-medium">How to set the steps</p>
          <SegmentedControl
            aria-label="How to set the steps"
            options={[
              { value: 'preset', label: 'Pick a ratio' },
              { value: 'fit', label: 'Fit my largest heading' },
            ]}
            value={how()}
            onChange={setHow}
          />
        </div>
        <Show
          when={how() === 'fit'}
          fallback={<SelectField id="type-scale-ratio" label="Ratio" value={preset()} options={RATIO_OPTIONS} onChange={setPreset} />}
        >
          <NumberField id="type-scale-largest" label="Largest heading size" unit="px" value={largest()} min={1} onChange={setLargest} />
          <Show when={fitNote()}>
            <p class="text-xs text-muted">{fitNote()}</p>
          </Show>
        </Show>
        <RangeField id="type-scale-up" label="Steps above the body size" value={up()} min={1} max={10} onChange={setUp} />
        <RangeField id="type-scale-down" label="Steps below the body size" value={down()} min={0} max={6} onChange={setDown} />
        <SelectField
          id="type-scale-unit"
          label="Write sizes in"
          value={unit()}
          options={[
            { value: 'rem', label: 'rem (follows the reader\'s font size)' },
            { value: 'px', label: 'px' },
          ]}
          onChange={setUnit}
        />
        <Show when={unit() === 'rem'}>
          <NumberField id="type-scale-root" label="Root font size" unit="px" value={root()} min={1} onChange={setRoot} hint="16 by default" />
        </Show>
      </CssGenTool>
      <ToolContent route="type-scale" copy={copy} />
    </main>
  );
}
