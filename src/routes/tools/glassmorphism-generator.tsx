import { createSignal } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import CssGenTool from '../../components/CssGenTool';
import { ColorField, ControlGroup, RangeField } from '../../components/DesignControls';
import { ContrastReadout, PresetPicker } from '../../components/CssGenParts';
import { Preview } from '../previews/glassmorphism-generator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { GLASS_PRESETS, glassCss, glassDeclarations, glassTextContrast, type GlassSpec } from '@core/css/glass';
import copy from '../../catalogue/glassmorphism-generator/copy';

type Behind = 'busy' | 'flat';

const START = 'Frosted';

/** Glassmorphism Generator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('glassmorphism-generator', copy);
  const first = GLASS_PRESETS.find((p) => p.name === START)!;
  const [spec, setSpec] = createSignal<GlassSpec>({ ...first.spec });
  const [text, setText] = createSignal(first.text);
  const [behind, setBehind] = createSignal<Behind>('busy');
  const [colors, setColors] = createSignal<[string, string, string]>(['#ff7a45', '#9b5de5', '#00bbf9']);

  const set = (p: Partial<GlassSpec>) => setSpec((s) => ({ ...s, ...p }));
  const setColor = (i: number, c: string) => setColors((all) => all.map((v, j) => (j === i ? c : v)) as [string, string, string]);
  const current = () =>
    GLASS_PRESETS.find((p) => JSON.stringify(p.spec) === JSON.stringify(spec()) && p.text === text())?.name ?? null;
  const pick = (name: string) => {
    const p = GLASS_PRESETS.find((x) => x.name === name)!;
    setSpec({ ...p.spec });
    setText(p.text);
  };
  // Measured against every colour the pane can sit over; on the flat backdrop that is only the first.
  const worst = () => glassTextContrast(spec(), text(), behind() === 'busy' ? colors() : [colors()[0]]);

  const backdrop = () => {
    const [a, b, c] = colors();
    return behind() === 'busy'
      ? `.stage{background:${a};position:relative}` +
          `.stage::before,.stage::after{content:"";position:absolute;border-radius:50%}` +
          `.stage::before{width:46%;aspect-ratio:1;left:6%;top:-8%;background:${b}}` +
          `.stage::after{width:38%;aspect-ratio:1;right:4%;bottom:-10%;background:${c}}` +
          `.stripes{position:absolute;inset:auto 0 18% 0;height:18%;background:repeating-linear-gradient(90deg,${c} 0 14px,transparent 14px 28px);opacity:.7}`
      : `.stage{background:${a};position:relative}.stripes{display:none}`;
  };

  return (
    <main class="mx-auto max-w-5xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="glassmorphism-generator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CssGenTool
        id="glass"
        backdrops={false}
        code={() => glassCss('.glass', spec(), text())}
        preview={() => ({
          html: '<div class="stripes"></div><div class="glass"><strong>Frosted glass</strong><span>Text on the pane, over whatever is behind it.</span></div>',
          css:
            backdrop() +
            `.glass{position:relative;z-index:1;box-sizing:border-box;width:min(300px,85%);padding:24px;display:flex;flex-direction:column;gap:8px;line-height:1.4;color:${text()};${glassDeclarations(spec()).join(';')}}` +
            '.glass strong{font-size:20px}',
        })}
        previewControls={
          <div class="space-y-3">
            <div>
              <p class="m-0 mb-1 text-sm font-medium">Behind the glass</p>
              <SegmentedControl
                aria-label="Behind the glass"
                options={[
                  { value: 'busy', label: 'Shapes and colour' },
                  { value: 'flat', label: 'One flat colour' },
                ]}
                value={behind()}
                onChange={setBehind}
              />
            </div>
            <p class="m-0 text-sm text-muted">
              The blur only shows when something busy sits behind the pane. Switch to one flat colour and the glass turns into a plain see-through box.
            </p>
            <div class="grid gap-3 sm:grid-cols-3">
              <ColorField id="glass-bg-1" label="Background" value={colors()[0]} onChange={(c) => setColor(0, c)} />
              <ColorField id="glass-bg-2" label="Shape 1" value={colors()[1]} onChange={(c) => setColor(1, c)} />
              <ColorField id="glass-bg-3" label="Shape 2" value={colors()[2]} onChange={(c) => setColor(2, c)} />
            </div>
          </div>
        }
      >
        <PresetPicker legend="Start from a look" names={GLASS_PRESETS.map((p) => p.name)} current={current()} onPick={pick} />
        <ControlGroup legend="The pane">
          <ColorField id="glass-tint" label="Tint" value={spec().tint} onChange={(tint) => set({ tint })} />
          <RangeField id="glass-opacity" label="Tint strength" value={spec().opacity} min={0} max={100} unit="%" onChange={(opacity) => set({ opacity })} />
          <RangeField id="glass-blur" label="Blur" value={spec().blur} min={0} max={40} unit="px" onChange={(blur) => set({ blur })} />
          <RangeField id="glass-saturate" label="Colour boost" value={spec().saturate} min={100} max={250} unit="%" onChange={(saturate) => set({ saturate })} />
          <RangeField id="glass-border" label="Edge highlight" value={spec().border} min={0} max={100} unit="%" onChange={(border) => set({ border })} />
          <RangeField id="glass-radius" label="Corner radius" value={spec().radius} min={0} max={48} unit="px" onChange={(radius) => set({ radius })} />
        </ControlGroup>
        <ColorField id="glass-text" label="Text colour" value={text()} onChange={setText} />
        <ContrastReadout label="Text contrast at the weakest spot" ratio={worst()?.ratio ?? null} need={4.5} textLevel />
      </CssGenTool>
      <ToolContent route="glassmorphism-generator" copy={copy} />
    </main>
  );
}
