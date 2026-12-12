import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CssGenTool from '../../components/CssGenTool';
import { ColorField, ControlGroup, RangeField } from '../../components/DesignControls';
import { Pills } from '../../components/ImageGeometryShell';
import { Preview } from '../previews/css-loader-generator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { loaderCode, LOADER_KINDS, type LoaderKind, type LoaderSpec } from '@core/css/loader';
import { htmlCssSnippet } from '@core/css/snippet';
import copy from '../../catalogue/css-loader-generator/copy';

const LABEL: Record<LoaderKind, string> = { ring: 'Ring', 'dual-ring': 'Two arcs', dots: 'Bouncing dots', bars: 'Bars', pulse: 'Pulse' };

/** CSS Loader Generator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('css-loader-generator', copy);
  const [spec, setSpec] = createSignal<LoaderSpec>({ kind: 'ring', color: '#3b82f6', size: 48, speed: 1 });
  const set = (p: Partial<LoaderSpec>) => setSpec((s) => ({ ...s, ...p }));
  const code = () => loaderCode(spec());

  return (
    <main class="mx-auto max-w-5xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="css-loader-generator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CssGenTool id="loader" codeLabel="HTML and CSS" copyLabel="Copy code" code={() => htmlCssSnippet(code().html, code().css)} preview={() => code()}>
        <Pills label="Style" options={LOADER_KINDS.map((k) => ({ value: k, label: LABEL[k] }))} value={spec().kind} onChange={(kind) => set({ kind })} />
        <ControlGroup legend="Look">
          <ColorField id="loader-color" label="Colour" value={spec().color} onChange={(color) => set({ color })} />
          <RangeField id="loader-size" label="Size" value={spec().size} min={16} max={120} unit="px" onChange={(size) => set({ size })} />
          <RangeField id="loader-speed" label="Seconds per turn" value={spec().speed} min={0.4} max={3} step={0.1} unit="s" onChange={(speed) => set({ speed })} />
        </ControlGroup>
        <p class="m-0 text-xs text-muted">Screen readers hear "Loading…". People who turn on reduced motion get a slow fade instead of the spin.</p>
      </CssGenTool>
      <ToolContent route="css-loader-generator" copy={copy} />
    </main>
  );
}
