import { createSignal, Index, Match, Show, Switch } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import CssGenTool from '../../components/CssGenTool';
import { ColorField, ControlGroup, GhostButton, ItemCard, RangeField, SelectField } from '../../components/DesignControls';
import { GradientGeneratorPreview } from '../tool-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { gradientDeclarations, type GradientSpec, type MeshPoint, type Stop } from '@core/css/gradient';
import { cssRule } from '@core/css/rule';
import copy from '../../catalogue/gradient-generator/copy';

type Kind = GradientSpec['kind'];

const MAX = 8;

const randomHex = () =>
  `#${Math.floor(Math.random() * 0xffffff)
    .toString(16)
    .padStart(6, '0')}`;

/** Gradient Generator (English only; see src/catalogue). Mesh is a mode here, not its own page. */
export default function Tool() {
  useSeo('gradient-generator', copy);
  const [kind, setKind] = createSignal<Kind>('linear');
  const [angle, setAngle] = createSignal(135);
  const [shape, setShape] = createSignal<'circle' | 'ellipse'>('ellipse');
  const [x, setX] = createSignal(50);
  const [y, setY] = createSignal(50);
  const [stops, setStops] = createSignal<Stop[]>([
    { color: '#ff7a45', at: 0 },
    { color: '#9b5de5', at: 50 },
    { color: '#3d5afe', at: 100 },
  ]);
  const [base, setBase] = createSignal('#fff6d6');
  const [points, setPoints] = createSignal<MeshPoint[]>([
    { color: '#ff7a45', x: 10, y: 20, size: 55 },
    { color: '#9b5de5', x: 85, y: 15, size: 50 },
    { color: '#7cc6fe', x: 20, y: 90, size: 50 },
    { color: '#ffc93c', x: 80, y: 85, size: 45 },
  ]);

  const spec = (): GradientSpec => {
    switch (kind()) {
      case 'linear':
        return { kind: 'linear', angle: angle(), stops: stops() };
      case 'radial':
        return { kind: 'radial', shape: shape(), x: x(), y: y(), stops: stops() };
      case 'conic':
        return { kind: 'conic', angle: angle(), x: x(), y: y(), stops: stops() };
      case 'mesh':
        return { kind: 'mesh', base: base(), points: points() };
    }
  };

  const decls = () => gradientDeclarations(spec());
  const setStop = (i: number, s: Partial<Stop>) => setStops((all) => all.map((v, j) => (j === i ? { ...v, ...s } : v)));
  const setPoint = (i: number, p: Partial<MeshPoint>) =>
    setPoints((all) => all.map((v, j) => (j === i ? { ...v, ...p } : v)));

  return (
    <main class="mx-auto max-w-5xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="gradient-generator" preview={GradientGeneratorPreview}>
        {copy.heroNote}
      </ToolHero>
      <CssGenTool
        id="gradient"
        code={() => cssRule('.gradient', decls())}
        preview={() => ({
          html: '<div class="g"></div>',
          css: `.g{width:100%;height:100%;border-radius:14px;${decls().replace(/\n/g, '')}}`,
        })}
      >
        <SegmentedControl
          aria-label="Gradient type"
          options={[
            { value: 'linear', label: 'Linear' },
            { value: 'radial', label: 'Radial' },
            { value: 'conic', label: 'Conic' },
            { value: 'mesh', label: 'Mesh' },
          ]}
          value={kind()}
          onChange={setKind}
        />

        <Show when={kind() === 'linear' || kind() === 'conic'}>
          <RangeField
            id="gradient-angle"
            label={kind() === 'conic' ? 'Start angle' : 'Angle'}
            value={angle()}
            min={0}
            max={360}
            unit="deg"
            onChange={setAngle}
          />
        </Show>
        <Show when={kind() === 'radial'}>
          <SelectField
            id="gradient-shape"
            label="Shape"
            value={shape()}
            options={[
              { value: 'ellipse', label: 'Ellipse' },
              { value: 'circle', label: 'Circle' },
            ]}
            onChange={setShape}
          />
        </Show>
        <Show when={kind() === 'radial' || kind() === 'conic'}>
          <RangeField id="gradient-x" label="Centre across" value={x()} min={0} max={100} unit="%" onChange={setX} />
          <RangeField id="gradient-y" label="Centre down" value={y()} min={0} max={100} unit="%" onChange={setY} />
        </Show>

        <Switch>
          <Match when={kind() !== 'mesh'}>
            <ControlGroup legend="Colour stops">
              <Index each={stops()}>
                {(s, i) => (
                  <ItemCard>
                    <ColorField id={`stop-${i}-color`} label={`Colour ${i + 1}`} value={s().color} onChange={(c) => setStop(i, { color: c })} />
                    <RangeField id={`stop-${i}-at`} label="Position" value={s().at} min={0} max={100} unit="%" onChange={(at) => setStop(i, { at })} />
                    <Show when={stops().length > 2}>
                      <GhostButton onClick={() => setStops((all) => all.filter((_, j) => j !== i))}>Remove colour {i + 1}</GhostButton>
                    </Show>
                  </ItemCard>
                )}
              </Index>
              <GhostButton
                disabled={stops().length >= MAX}
                onClick={() => setStops((all) => [...all, { color: randomHex(), at: 100 }])}
              >
                Add a colour
              </GhostButton>
            </ControlGroup>
          </Match>
          <Match when={kind() === 'mesh'}>
            <ColorField id="mesh-base" label="Base colour" value={base()} onChange={setBase} />
            <ControlGroup legend="Colour blobs">
              <Index each={points()}>
                {(p, i) => (
                  <ItemCard>
                    <ColorField id={`blob-${i}-color`} label={`Blob ${i + 1}`} value={p().color} onChange={(c) => setPoint(i, { color: c })} />
                    <RangeField id={`blob-${i}-x`} label="Across" value={p().x} min={0} max={100} unit="%" onChange={(v) => setPoint(i, { x: v })} />
                    <RangeField id={`blob-${i}-y`} label="Down" value={p().y} min={0} max={100} unit="%" onChange={(v) => setPoint(i, { y: v })} />
                    <RangeField id={`blob-${i}-size`} label="Reach" value={p().size} min={5} max={100} unit="%" onChange={(v) => setPoint(i, { size: v })} />
                    <Show when={points().length > 1}>
                      <GhostButton onClick={() => setPoints((all) => all.filter((_, j) => j !== i))}>Remove blob {i + 1}</GhostButton>
                    </Show>
                  </ItemCard>
                )}
              </Index>
              <div class="flex flex-wrap gap-2">
                <GhostButton
                  disabled={points().length >= MAX}
                  onClick={() =>
                    setPoints((all) => [
                      ...all,
                      { color: randomHex(), x: Math.round(Math.random() * 100), y: Math.round(Math.random() * 100), size: 50 },
                    ])
                  }
                >
                  Add a blob
                </GhostButton>
                <GhostButton
                  onClick={() =>
                    setPoints((all) => all.map((p) => ({ ...p, x: Math.round(Math.random() * 100), y: Math.round(Math.random() * 100) })))
                  }
                >
                  Shuffle positions
                </GhostButton>
              </div>
            </ControlGroup>
          </Match>
        </Switch>
      </CssGenTool>
      <ToolContent route="gradient-generator" copy={copy} />
    </main>
  );
}
