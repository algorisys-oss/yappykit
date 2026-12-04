import { createSignal, Show } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import CssGenTool from '../../components/CssGenTool';
import { CheckField, ColorField, RangeField } from '../../components/DesignControls';
import { ContrastReadout, PresetPicker } from '../../components/CssGenParts';
import { Preview } from '../previews/neumorphism-generator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { NEU_PRESETS, neuDeclarations, neuEdgeContrast, visibleBorder, type NeuShape, type NeuSpec } from '@core/css/neumorphism';
import { contrastOf } from '@core/css/colour';
import { cssRule } from '@core/css/rule';
import copy from '../../catalogue/neumorphism-generator/copy';

const START = 'Soft grey';
/** WCAG 2.1 success criterion 1.4.11: the boundary of a control needs 3:1 against what is next to it. */
const NON_TEXT = 3;

/** Neumorphism Generator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('neumorphism-generator', copy);
  const [spec, setSpec] = createSignal<NeuSpec>({ ...NEU_PRESETS.find((p) => p.name === START)!.spec });
  const set = (p: Partial<NeuSpec>) => setSpec((s) => ({ ...s, ...p }));
  const current = () => NEU_PRESETS.find((p) => JSON.stringify(p.spec) === JSON.stringify(spec()))?.name ?? null;
  const decls = () => neuDeclarations(spec());
  const edge = () => neuEdgeContrast(spec());
  const border = () => contrastOf(visibleBorder(spec().base), spec().base);

  return (
    <main class="mx-auto max-w-5xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="neumorphism-generator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CssGenTool
        id="neu"
        backdrops={false}
        code={() => `${cssRule('.surface', [`background: ${spec().base}`])}\n\n${cssRule('.neu', decls())}`}
        preview={() => ({
          html: '<div class="neu"></div>',
          css: `.stage{background:${spec().base}}.neu{box-sizing:border-box;width:42%;max-width:180px;aspect-ratio:1;${decls().join(';')}}`,
        })}
      >
        <PresetPicker legend="Start from a look" names={NEU_PRESETS.map((p) => p.name)} current={current()} onPick={(n) => setSpec({ ...NEU_PRESETS.find((p) => p.name === n)!.spec })} />
        <ColorField id="neu-base" label="Surface colour" value={spec().base} onChange={(base) => set({ base })} />
        <SegmentedControl<NeuShape>
          aria-label="Shape"
          options={[
            { value: 'flat', label: 'Flat' },
            { value: 'convex', label: 'Convex' },
            { value: 'concave', label: 'Concave' },
            { value: 'pressed', label: 'Pressed' },
          ]}
          value={spec().shape}
          onChange={(shape) => set({ shape })}
        />
        <RangeField id="neu-distance" label="Distance" value={spec().distance} min={1} max={40} unit="px" onChange={(distance) => set({ distance })} />
        <RangeField id="neu-blur" label="Blur" value={spec().blur} min={0} max={80} unit="px" onChange={(blur) => set({ blur })} />
        <RangeField id="neu-intensity" label="Intensity" value={spec().intensity} min={1} max={50} unit="%" onChange={(intensity) => set({ intensity })} />
        <RangeField id="neu-radius" label="Corner radius" value={spec().radius} min={0} max={200} unit="px" onChange={(radius) => set({ radius })} />

        <div class="space-y-2 rounded border border-border bg-bg p-3">
          <ContrastReadout label="Edge contrast from the shadow" ratio={edge()} need={NON_TEXT} />
          <Show when={(edge() ?? 0) < NON_TEXT}>
            <p class="m-0 text-sm text-muted">
              The shape is the same colour as the surface and only the soft shadow marks its edge. WCAG asks for 3:1 at the edge of a button or a field, so
              people with low vision may not see this one. Add the border, or keep the look for decoration.
            </p>
          </Show>
          <CheckField id="neu-border" label="Add a visible border (3:1)" checked={spec().border} onChange={(b) => set({ border: b })} />
          <Show when={spec().border}>
            <ContrastReadout label="Border contrast" ratio={border()} need={NON_TEXT} />
          </Show>
        </div>
      </CssGenTool>
      <ToolContent route="neumorphism-generator" copy={copy} />
    </main>
  );
}
