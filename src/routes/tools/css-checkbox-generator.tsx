import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CssGenTool from '../../components/CssGenTool';
import { ColorField, ControlGroup, RangeField, TextField } from '../../components/DesignControls';
import { ContrastReadout } from '../../components/CssGenParts';
import { Pills } from '../../components/ImageGeometryShell';
import { Preview } from '../previews/css-checkbox-generator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { checkboxCode, type CheckboxSpec, type CheckMark } from '@core/css/checkbox';
import { htmlCssSnippet } from '@core/css/snippet';
import { contrastOf } from '@core/css/colour';
import copy from '../../catalogue/css-checkbox-generator/copy';

const MARKS: ReadonlyArray<{ value: CheckMark; label: string }> = [
  { value: 'tick', label: 'Tick' },
  { value: 'cross', label: 'Cross' },
  { value: 'dot', label: 'Dot' },
];

/** CSS Checkbox Generator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('css-checkbox-generator', copy);
  const [spec, setSpec] = createSignal<CheckboxSpec>({ color: '#7c3aed', size: 22, radius: 6, mark: 'tick', label: 'Remember me' });
  const set = (p: Partial<CheckboxSpec>) => setSpec((s) => ({ ...s, ...p }));
  const code = () => checkboxCode(spec());

  return (
    <main class="mx-auto max-w-5xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="css-checkbox-generator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CssGenTool
        id="checkbox"
        codeLabel="HTML and CSS"
        copyLabel="Copy code"
        code={() => htmlCssSnippet(code().html, code().css)}
        preview={() => {
          const h = code().html;
          return {
            html: `<div class="col">${h}${h.replace('type="checkbox">', 'type="checkbox" checked>')}${h.replace('type="checkbox">', 'type="checkbox" checked disabled>').replace(/<span>.*<\/span>/, '<span>Disabled</span>')}</div>`,
            css: `.col{display:flex;flex-direction:column;gap:14px}${code().css}`,
          };
        }}
        previewControls={<p class="m-0 text-xs text-muted">Click them, or Tab and press Space: they are real checkboxes. The third shows the disabled state.</p>}
      >
        <Pills label="Mark" options={MARKS} value={spec().mark} onChange={(mark) => set({ mark })} />
        <ControlGroup legend="Look">
          <ColorField id="checkbox-color" label="Colour" value={spec().color} onChange={(color) => set({ color })} />
          <RangeField id="checkbox-size" label="Size" value={spec().size} min={14} max={40} unit="px" onChange={(size) => set({ size })} />
          <RangeField id="checkbox-radius" label="Corner radius" value={spec().radius} min={0} max={20} unit="px" onChange={(radius) => set({ radius })} />
        </ControlGroup>
        <div class="space-y-1 rounded border border-border bg-bg p-3">
          <ContrastReadout label="White mark on the colour" ratio={contrastOf('#ffffff', spec().color)} need={3} />
          <ContrastReadout label="Box edge on a white page" ratio={contrastOf(spec().color, '#ffffff')} need={3} />
        </div>
        <TextField id="checkbox-label" label="Label" value={spec().label} onInput={(label) => set({ label })} />
      </CssGenTool>
      <ToolContent route="css-checkbox-generator" copy={copy} />
    </main>
  );
}
