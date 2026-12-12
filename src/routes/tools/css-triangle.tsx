import { createSignal } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import CssGenTool from '../../components/CssGenTool';
import { ColorField, ControlGroup, RangeField } from '../../components/DesignControls';
import { Pills } from '../../components/ImageGeometryShell';
import { Preview } from '../previews/css-triangle';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { triangleCss, triangleDeclarations, TRIANGLE_DIRECTIONS, type TriangleDirection, type TriangleMethod, type TriangleSpec } from '@core/css/triangle';
import copy from '../../catalogue/css-triangle/copy';

const LABEL: Record<TriangleDirection, string> = {
  up: 'Up', down: 'Down', left: 'Left', right: 'Right',
  'top-left': 'Top left', 'top-right': 'Top right', 'bottom-left': 'Bottom left', 'bottom-right': 'Bottom right',
};

/** CSS Triangle Generator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('css-triangle', copy);
  const [spec, setSpec] = createSignal<TriangleSpec>({ direction: 'up', width: 120, height: 100, color: '#3b82f6' });
  const [method, setMethod] = createSignal<TriangleMethod>('border');
  const set = (p: Partial<TriangleSpec>) => setSpec((s) => ({ ...s, ...p }));

  return (
    <main class="mx-auto max-w-5xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="css-triangle" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CssGenTool
        id="triangle"
        initialBackdrop="checks"
        code={() => triangleCss(spec(), method())}
        preview={() => ({ html: '<div class="triangle"></div>', css: `.triangle{${triangleDeclarations(spec(), method()).join(';')}}` })}
      >
        <Pills label="Points" options={TRIANGLE_DIRECTIONS.map((d) => ({ value: d, label: LABEL[d] }))} value={spec().direction} onChange={(direction) => set({ direction })} />
        <ControlGroup legend="Size and colour">
          <RangeField id="triangle-width" label="Width" value={spec().width} min={4} max={300} unit="px" onChange={(width) => set({ width })} />
          <RangeField id="triangle-height" label="Height" value={spec().height} min={4} max={300} unit="px" onChange={(height) => set({ height })} />
          <ColorField id="triangle-color" label="Colour" value={spec().color} onChange={(color) => set({ color })} />
        </ControlGroup>
        <div class="space-y-2">
          <p class="m-0 text-sm font-bold">Made with</p>
          <SegmentedControl
            aria-label="Made with"
            options={[
              { value: 'border', label: 'Borders' },
              { value: 'clip-path', label: 'clip-path' },
            ]}
            value={method()}
            onChange={setMethod}
          />
          <p class="m-0 text-xs text-muted">
            {method() === 'border' ? 'Works in every browser, even very old ones. The element has no size of its own: the borders are the triangle.' : 'A real box cut to shape, so it can take a gradient, an image or a transition. Supported in all current browsers.'}
          </p>
        </div>
      </CssGenTool>
      <ToolContent route="css-triangle" copy={copy} />
    </main>
  );
}
