import { createSignal } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import CssGenTool from '../../components/CssGenTool';
import { ColorField, RangeField, TextField } from '../../components/DesignControls';
import { ContrastReadout, PresetPicker, statesPreview } from '../../components/CssGenParts';
import { Preview } from '../previews/neo-brutalism-generator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { BRUTAL_PRESETS, brutalRules, brutalTextContrast, type BrutalSpec } from '@core/css/brutalism';
import { previewStatesCss, statesCss } from '@core/css/states';
import { escapeHtml } from '@core/css/escape';
import copy from '../../catalogue/neo-brutalism-generator/copy';

const START = 'Lemon';

/** Neo-Brutalism Generator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('neo-brutalism-generator', copy);
  const [spec, setSpec] = createSignal<BrutalSpec>({ ...BRUTAL_PRESETS.find((p) => p.name === START)!.spec });
  const [label, setLabel] = createSignal('Get started');
  const set = (p: Partial<BrutalSpec>) => setSpec((s) => ({ ...s, ...p }));
  const current = () => BRUTAL_PRESETS.find((p) => JSON.stringify(p.spec) === JSON.stringify(spec()))?.name ?? null;
  const rules = () => brutalRules(spec());

  return (
    <main class="mx-auto max-w-5xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="neo-brutalism-generator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CssGenTool
        id="brutal"
        code={() => statesCss('.brutal', rules())}
        preview={() => {
          const p = statesPreview('brutal', escapeHtml(label()));
          return {
            html: p.html,
            css: p.css + '.brutal{padding:14px 22px;font-size:16px;font-weight:700;cursor:pointer}' + previewStatesCss('.brutal', rules()),
          };
        }}
        previewControls={<TextField id="brutal-label" label="Sample text" value={label()} onInput={setLabel} />}
      >
        <PresetPicker legend="Start from a look" names={BRUTAL_PRESETS.map((p) => p.name)} current={current()} onPick={(n) => setSpec({ ...BRUTAL_PRESETS.find((p) => p.name === n)!.spec })} />
        <ColorField id="brutal-fill" label="Fill colour" value={spec().fill} onChange={(fill) => set({ fill })} />
        <ColorField id="brutal-ink" label="Ink (border, shadow and text)" value={spec().ink} onChange={(ink) => set({ ink })} />
        <ContrastReadout label="Text contrast" ratio={brutalTextContrast(spec())} need={4.5} textLevel />
        <RangeField id="brutal-border" label="Border width" value={spec().border} min={1} max={8} unit="px" onChange={(border) => set({ border })} />
        <RangeField id="brutal-offset" label="Shadow offset" value={spec().offset} min={0} max={16} unit="px" onChange={(offset) => set({ offset })} />
        <RangeField id="brutal-radius" label="Corner radius" value={spec().radius} min={0} max={32} unit="px" onChange={(radius) => set({ radius })} />
        <div>
          <p class="m-0 mb-1 text-sm font-medium">On hover</p>
          <SegmentedControl<BrutalSpec['motion']>
            aria-label="On hover"
            options={[
              { value: 'press', label: 'Press in' },
              { value: 'lift', label: 'Lift up' },
              { value: 'none', label: 'Stay still' },
            ]}
            value={spec().motion}
            onChange={(motion) => set({ motion })}
          />
        </div>
      </CssGenTool>
      <ToolContent route="neo-brutalism-generator" copy={copy} />
    </main>
  );
}
