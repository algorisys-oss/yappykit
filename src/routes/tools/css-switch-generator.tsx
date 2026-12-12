import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CssGenTool from '../../components/CssGenTool';
import { ColorField, ControlGroup, RangeField, TextField } from '../../components/DesignControls';
import { ContrastReadout } from '../../components/CssGenParts';
import { Preview } from '../previews/css-switch-generator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { switchCode, type SwitchSpec } from '@core/css/toggle-switch';
import { htmlCssSnippet } from '@core/css/snippet';
import { contrastOf } from '@core/css/colour';
import copy from '../../catalogue/css-switch-generator/copy';

/** CSS Toggle Switch Generator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('css-switch-generator', copy);
  const [spec, setSpec] = createSignal<SwitchSpec>({ on: '#16a34a', off: '#64748b', knob: '#ffffff', width: 52, height: 30, label: 'Notifications' });
  const set = (p: Partial<SwitchSpec>) => setSpec((s) => ({ ...s, ...p }));
  const code = () => switchCode(spec());

  return (
    <main class="mx-auto max-w-5xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="css-switch-generator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CssGenTool
        id="switch"
        codeLabel="HTML and CSS"
        copyLabel="Copy code"
        code={() => htmlCssSnippet(code().html, code().css)}
        preview={() => ({ html: `<div class="col">${code().html}${code().html.replace('role="switch">', 'role="switch" checked>')}</div>`, css: `.col{display:flex;flex-direction:column;gap:16px}${code().css}` })}
        previewControls={<p class="m-0 text-xs text-muted">Click the switches, or Tab to one and press Space: they are real checkboxes.</p>}
      >
        <ControlGroup legend="Colours">
          <ColorField id="switch-on" label="On" value={spec().on} onChange={(on) => set({ on })} />
          <ColorField id="switch-off" label="Off" value={spec().off} onChange={(off) => set({ off })} />
          <ColorField id="switch-knob" label="Knob" value={spec().knob} onChange={(knob) => set({ knob })} />
        </ControlGroup>
        <div class="space-y-1 rounded border border-border bg-bg p-3">
          <ContrastReadout label="Knob on the On colour" ratio={contrastOf(spec().knob, spec().on)} need={3} />
          <ContrastReadout label="Knob on the Off colour" ratio={contrastOf(spec().knob, spec().off)} need={3} />
        </div>
        <ControlGroup legend="Size">
          <RangeField id="switch-width" label="Width" value={spec().width} min={32} max={96} unit="px" onChange={(width) => set({ width: Math.max(width, spec().height + 8) })} />
          <RangeField id="switch-height" label="Height" value={spec().height} min={16} max={48} unit="px" onChange={(height) => set({ height, width: Math.max(spec().width, height + 8) })} />
        </ControlGroup>
        <TextField id="switch-label" label="Label" value={spec().label} onInput={(label) => set({ label })} />
      </CssGenTool>
      <ToolContent route="css-switch-generator" copy={copy} />
    </main>
  );
}
