import { createSignal } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import CssGenTool from '../../components/CssGenTool';
import { ColorField, ControlGroup, RangeField, TextField } from '../../components/DesignControls';
import { ContrastReadout, PresetPicker, statesPreview } from '../../components/CssGenParts';
import { Preview } from '../previews/css-button-generator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { BUTTON_PRESETS, buttonChecks, buttonRules, type ButtonSpec, type ButtonVariant } from '@core/css/button';
import { previewStatesCss, statesCss } from '@core/css/states';
import { contrastOf } from '@core/css/colour';
import { escapeHtml } from '@core/css/escape';
import copy from '../../catalogue/css-button-generator/copy';

const START = 'Primary';

/** CSS Button Generator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('css-button-generator', copy);
  const [spec, setSpec] = createSignal<ButtonSpec>({ ...BUTTON_PRESETS.find((p) => p.name === START)!.spec });
  const [text, setText] = createSignal('Save changes');
  const set = (p: Partial<ButtonSpec>) => setSpec((s) => ({ ...s, ...p }));
  const current = () => BUTTON_PRESETS.find((p) => JSON.stringify(p.spec) === JSON.stringify(spec()))?.name ?? null;
  const rules = () => buttonRules(spec());
  const checks = () => buttonChecks(spec());
  // The captions under the preview buttons sit on the page colour too.
  const captionInk = () => ((contrastOf('#000000', spec().page) ?? 21) >= (contrastOf('#ffffff', spec().page) ?? 0) ? '#1b1f3b' : '#f1f2ff');

  return (
    <main class="mx-auto max-w-5xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="css-button-generator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CssGenTool
        id="button"
        backdrops={false}
        code={() => statesCss('.button', rules())}
        preview={() => {
          const p = statesPreview('button', escapeHtml(text()));
          return {
            html: p.html,
            css: `.stage{background:${spec().page};color:${captionInk()}}` + p.css + previewStatesCss('.button', rules()),
          };
        }}
        previewControls={<TextField id="button-text" label="Button text" value={text()} onInput={setText} />}
      >
        <PresetPicker legend="Start from a look" names={BUTTON_PRESETS.map((p) => p.name)} current={current()} onPick={(n) => setSpec({ ...BUTTON_PRESETS.find((p) => p.name === n)!.spec })} />
        <SegmentedControl<ButtonVariant>
          aria-label="Style"
          options={[
            { value: 'solid', label: 'Solid' },
            { value: 'outline', label: 'Outline' },
            { value: 'soft', label: 'Soft' },
            { value: 'brutal', label: 'Neo-brutal' },
          ]}
          value={spec().variant}
          onChange={(variant) => set({ variant })}
        />
        <ControlGroup legend="Colours">
          <ColorField id="button-color" label="Button colour" value={spec().color} onChange={(color) => set({ color })} />
          <ColorField id="button-label" label="Label colour" value={spec().label} onChange={(label) => set({ label })} />
          <ColorField id="button-page" label="Page background" value={spec().page} onChange={(page) => set({ page })} />
          <ColorField id="button-ring" label="Focus ring" value={spec().ring} onChange={(ring) => set({ ring })} />
        </ControlGroup>
        <div class="space-y-1 rounded border border-border bg-bg p-3">
          <ContrastReadout label="Label" ratio={checks()?.label ?? null} need={4.5} textLevel />
          <ContrastReadout label="Label on hover" ratio={checks()?.hover ?? null} need={4.5} textLevel />
          <ContrastReadout label="Focus ring on the page" ratio={checks()?.ring ?? null} need={3} />
        </div>
        <ControlGroup legend="Size and shape">
          <RangeField id="button-radius" label="Corner radius" value={spec().radius} min={0} max={40} unit="px" onChange={(radius) => set({ radius })} />
          <RangeField id="button-pad-y" label="Padding, top and bottom" value={spec().padY} min={4} max={32} unit="px" onChange={(padY) => set({ padY })} />
          <RangeField id="button-pad-x" label="Padding, sides" value={spec().padX} min={8} max={64} unit="px" onChange={(padX) => set({ padX })} />
          <RangeField id="button-font" label="Text size" value={spec().fontSize} min={12} max={28} unit="px" onChange={(fontSize) => set({ fontSize })} />
        </ControlGroup>
      </CssGenTool>
      <ToolContent route="css-button-generator" copy={copy} />
    </main>
  );
}
