import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CssGenTool from '../../components/CssGenTool';
import { ColorField, ControlGroup, RangeField, TextField } from '../../components/DesignControls';
import { Preview } from '../previews/glitch-text-generator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { glitchCode, type GlitchSpec } from '@core/css/glitch';
import { htmlCssSnippet } from '@core/css/snippet';
import copy from '../../catalogue/glitch-text-generator/copy';

/** CSS Glitch Text Effect (English only; see src/catalogue). */
export default function Tool() {
  useSeo('glitch-text-generator', copy);
  const [spec, setSpec] = createSignal<GlitchSpec>({ text: 'GLITCH', a: '#ff00c1', b: '#00fff9', intensity: 3, speed: 2.5 });
  const [ink, setInk] = createSignal('#ffffff');
  const [size, setSize] = createSignal(64);
  const set = (p: Partial<GlitchSpec>) => setSpec((s) => ({ ...s, ...p }));
  const code = () => glitchCode(spec());

  return (
    <main class="mx-auto max-w-5xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="glitch-text-generator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CssGenTool
        id="glitch"
        initialBackdrop="dark"
        codeLabel="HTML and CSS"
        copyLabel="Copy code"
        code={() => htmlCssSnippet(code().html, `${code().css}\n.glitch {\n  color: ${ink()};\n  font-size: ${size()}px;\n}`)}
        preview={() => ({ html: code().html, css: `${code().css}.glitch{margin:0;color:${ink()};font-size:${size()}px;font-weight:800;letter-spacing:0.02em}` })}
        previewControls={<p class="m-0 text-xs text-muted">With reduced motion turned on in the system, the effect holds still as a colour split. Keep glitch text to headings: moving text is hard to read.</p>}
      >
        <TextField id="glitch-text" label="Text" value={spec().text} onInput={(text) => set({ text: text.slice(0, 40) })} />
        <ControlGroup legend="Colours">
          <ColorField id="glitch-ink" label="Text" value={ink()} onChange={setInk} />
          <ColorField id="glitch-a" label="First echo" value={spec().a} onChange={(a) => set({ a })} />
          <ColorField id="glitch-b" label="Second echo" value={spec().b} onChange={(b) => set({ b })} />
        </ControlGroup>
        <ControlGroup legend="Motion">
          <RangeField id="glitch-intensity" label="Shift" value={spec().intensity} min={1} max={10} unit="px" onChange={(intensity) => set({ intensity })} />
          <RangeField id="glitch-speed" label="Seconds per loop" value={spec().speed} min={0.5} max={6} step={0.1} unit="s" onChange={(speed) => set({ speed })} />
          <RangeField id="glitch-size" label="Text size" value={size()} min={24} max={120} unit="px" onChange={setSize} />
        </ControlGroup>
      </CssGenTool>
      <ToolContent route="glitch-text-generator" copy={copy} />
    </main>
  );
}
