import { createSignal, Index, Show } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import CssGenTool from '../../components/CssGenTool';
import { CheckField, ColorField, ControlGroup, ItemCard, RangeField } from '../../components/DesignControls';
import { PresetPicker } from '../../components/CssGenParts';
import { Preview } from '../previews/border-radius';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { RADIUS_PRESETS, radiusValue, type Corner, type RadiusSpec } from '@core/css/radius';
import { cssRule } from '@core/css/rule';
import copy from '../../catalogue/border-radius/copy';

type Corners = RadiusSpec['corners'];
type Shape = 'wide' | 'square' | 'tall';

const NAMES = ['Top left', 'Top right', 'Bottom right', 'Bottom left'] as const;
const START = 'Rounded';
const SHAPES: Record<Shape, string> = { wide: '3/2', square: '1/1', tall: '2/3' };

const cloneSpec = (s: RadiusSpec): RadiusSpec => ({ unit: s.unit, corners: s.corners.map((c) => ({ ...c })) as Corners });
const isElliptical = (s: RadiusSpec) => s.corners.some((c) => c.x !== c.y);
const isEven = (s: RadiusSpec) => s.corners.every((c) => c.x === s.corners[0].x && c.y === s.corners[0].y);

/** Border Radius Generator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('border-radius', copy);
  const first = cloneSpec(RADIUS_PRESETS.find((p) => p.name === START)!.spec);
  const [spec, setSpec] = createSignal<RadiusSpec>(first);
  const [linked, setLinked] = createSignal(isEven(first));
  const [elliptical, setElliptical] = createSignal(isElliptical(first));
  const [fill, setFill] = createSignal('#3d5afe');
  const [shape, setShape] = createSignal<Shape>('wide');

  const value = () => radiusValue(spec());
  const current = () => RADIUS_PRESETS.find((p) => JSON.stringify(p.spec) === JSON.stringify(spec()))?.name ?? null;
  // Pixels go up to 200 on the slider; the box beside it takes any size, such as 9999 for a pill.
  const max = () => (spec().unit === '%' ? 100 : 200);

  const pick = (name: string) => {
    const s = cloneSpec(RADIUS_PRESETS.find((p) => p.name === name)!.spec);
    setSpec(s);
    setLinked(isEven(s));
    setElliptical(isElliptical(s));
  };

  /** Change one corner, or every corner while they are linked. A circular corner keeps its two radii equal. */
  const setCorner = (i: number, p: Partial<Corner>) =>
    setSpec((s) => ({
      unit: s.unit,
      corners: s.corners.map((c, j) => {
        if (!linked() && j !== i) return c;
        const next = { ...c, ...p };
        return elliptical() ? next : { x: next.x, y: next.x };
      }) as Corners,
    }));

  const link = (on: boolean) => {
    setLinked(on);
    if (on) setSpec((s) => ({ unit: s.unit, corners: s.corners.map(() => ({ ...s.corners[0] })) as Corners }));
  };

  const ellipse = (on: boolean) => {
    setElliptical(on);
    if (!on) setSpec((s) => ({ unit: s.unit, corners: s.corners.map((c) => ({ x: c.x, y: c.x })) as Corners }));
  };

  const cornerFields = (i: number, c: () => Corner, label: string) => (
    <>
      <RangeField
        id={`radius-${i}-x`}
        label={elliptical() ? `${label}, across` : label}
        value={c().x}
        min={0}
        max={max()}
        unit={spec().unit}
        onChange={(x) => setCorner(i, { x })}
      />
      <Show when={elliptical()}>
        <RangeField id={`radius-${i}-y`} label={`${label}, down`} value={c().y} min={0} max={max()} unit={spec().unit} onChange={(y) => setCorner(i, { y })} />
      </Show>
    </>
  );

  return (
    <main class="mx-auto max-w-5xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="border-radius" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CssGenTool
        id="radius"
        code={() => cssRule('.rounded', [`border-radius: ${value()}`])}
        preview={() => ({
          html: '<div class="box"></div>',
          css: `.box{height:72%;aspect-ratio:${SHAPES[shape()]};max-width:100%;background:${fill()};border-radius:${value()}}`,
        })}
        previewControls={
          <div class="grid gap-3 sm:grid-cols-2">
            <ColorField id="radius-fill" label="Box colour" value={fill()} onChange={setFill} />
            <div>
              <p class="m-0 mb-1 text-sm font-medium">Box shape</p>
              <SegmentedControl
                aria-label="Box shape"
                options={[
                  { value: 'wide', label: 'Wide' },
                  { value: 'square', label: 'Square' },
                  { value: 'tall', label: 'Tall' },
                ]}
                value={shape()}
                onChange={setShape}
              />
            </div>
          </div>
        }
      >
        <PresetPicker legend="Start from a shape" names={RADIUS_PRESETS.map((p) => p.name)} current={current()} onPick={pick} />
        <SegmentedControl
          aria-label="Unit"
          options={[
            { value: 'px', label: 'Pixels' },
            { value: '%', label: 'Percent of the box' },
          ]}
          value={spec().unit}
          onChange={(unit) => setSpec((s) => ({ ...s, unit }))}
        />
        <CheckField id="radius-linked" label="Same on every corner" checked={linked()} onChange={link} />
        <CheckField id="radius-elliptical" label="Elliptical corners (different across and down)" checked={elliptical()} onChange={ellipse} />
        <Show
          when={!linked()}
          fallback={<ItemCard>{cornerFields(0, () => spec().corners[0], 'Every corner')}</ItemCard>}
        >
          <ControlGroup legend="Corners">
            <Index each={spec().corners}>{(c, i) => <ItemCard>{cornerFields(i, c, NAMES[i]!)}</ItemCard>}</Index>
          </ControlGroup>
        </Show>
      </CssGenTool>
      <ToolContent route="border-radius" copy={copy} />
    </main>
  );
}
