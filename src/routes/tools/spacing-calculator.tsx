import { createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CssGenTool from '../../components/CssGenTool';
import { NumberField, RangeField, SelectField } from '../../components/DesignControls';
import { Preview } from '../previews/spacing-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { cssNumber } from '@core/css/length';
import { escapeHtml } from '@core/css/escape';
import { spacingCss, spacingScale } from '@core/css/spacing-scale';
import copy from '../../catalogue/spacing-calculator/copy';

const SNAPS = [
  { value: '4', label: '4px grid' },
  { value: '8', label: '8px grid' },
  { value: '2', label: '2px grid' },
  { value: '1', label: 'Whole pixels only' },
] as const;

type Snap = (typeof SNAPS)[number]['value'];

/** Spacing Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('spacing-calculator', copy);
  const [smallest, setSmallest] = createSignal(4);
  const [largest, setLargest] = createSignal(64);
  const [steps, setSteps] = createSignal(7);
  const [growth, setGrowth] = createSignal<'growing' | 'even'>('growing');
  const [snap, setSnap] = createSignal<Snap>('4');
  const [unit, setUnit] = createSignal<'rem' | 'px'>('rem');
  const [root, setRoot] = createSignal(16);

  const result = (): { values: number[]; merged: number } | { error: string } => {
    try {
      if (!(root() > 0)) throw new Error('The root font size must be more than zero.');
      return spacingScale({ smallest: smallest(), largest: largest(), steps: Math.round(steps()), growth: growth(), snap: Number(snap()) });
    } catch (err) {
      return { error: (err as Error).message };
    }
  };

  const code = () => {
    const r = result();
    return 'error' in r ? `/* ${r.error} */` : spacingCss(r.values, unit(), root());
  };

  // Bars are drawn at their real size, up to the stage width, so the jumps between steps read true.
  const previewHtml = () => {
    const r = result();
    if ('error' in r) return `<p class="err">${escapeHtml(r.error)}</p>`;
    return (
      '<div class="list">' +
      r.values
        .map((v, i) => `<div class="row"><span class="tag">--space-${i + 1} ${cssNumber(v, 2)}px</span><span class="bar" style="width:${v}px"></span></div>`)
        .join('') +
      '</div>'
    );
  };

  const merged = () => {
    const r = result();
    return 'error' in r || r.merged === 0 ? '' : `${r.merged} ${r.merged === 1 ? 'step landed' : 'steps landed'} on the same grid line as its neighbour and ${r.merged === 1 ? 'was' : 'were'} merged. Use fewer steps or a finer grid to keep them apart.`;
  };

  return (
    <main class="mx-auto max-w-5xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="spacing-calculator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CssGenTool
        id="spacing"
        code={code}
        stageHeight="22rem"
        preview={() => ({
          html: previewHtml(),
          css:
            '.stage{align-items:flex-start;justify-content:flex-start;overflow:auto;}' +
            '.list{width:100%;}' +
            '.row{display:flex;align-items:center;gap:12px;padding:5px 0;}' +
            '.tag{flex:0 0 9em;font:12px ui-monospace,monospace;opacity:.75;}' +
            '.bar{display:block;height:16px;max-width:calc(100% - 9em);background:currentColor;opacity:.55;border-radius:2px;}' +
            '.err{font-size:14px;}',
        })}
      >
        <NumberField id="spacing-smallest" label="Smallest space" unit="px" value={smallest()} min={1} onChange={setSmallest} hint="A hairline gap" />
        <NumberField id="spacing-largest" label="Largest space" unit="px" value={largest()} min={1} onChange={setLargest} hint="Between page sections" />
        <RangeField id="spacing-steps" label="Steps" value={steps()} min={2} max={20} onChange={setSteps} />
        <SelectField
          id="spacing-growth"
          label="Steps grow"
          value={growth()}
          options={[
            { value: 'growing', label: 'Faster as they get bigger' },
            { value: 'even', label: 'By the same amount each time' },
          ]}
          onChange={setGrowth}
        />
        <SelectField id="spacing-snap" label="Snap to" value={snap()} options={SNAPS} onChange={setSnap} />
        <Show when={merged()}>
          <p class="text-xs text-muted">{merged()}</p>
        </Show>
        <SelectField
          id="spacing-unit"
          label="Write sizes in"
          value={unit()}
          options={[
            { value: 'rem', label: 'rem' },
            { value: 'px', label: 'px' },
          ]}
          onChange={setUnit}
        />
        <Show when={unit() === 'rem'}>
          <NumberField id="spacing-root" label="Root font size" unit="px" value={root()} min={1} onChange={setRoot} hint="16 by default" />
        </Show>
      </CssGenTool>
      <ToolContent route="spacing-calculator" copy={copy} />
    </main>
  );
}
