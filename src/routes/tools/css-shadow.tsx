import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CssGenTool from '../../components/CssGenTool';
import { ColorField, RangeField } from '../../components/DesignControls';
import { PresetPicker, ShadowLayersEditor } from '../../components/CssGenParts';
import { Preview } from '../previews/css-shadow';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { BOX_SHADOW_PRESETS, boxShadowValue, type ShadowLayer } from '@core/css/shadow';
import { cssRule } from '@core/css/rule';
import copy from '../../catalogue/css-shadow/copy';

const START = 'Card';
const clone = (layers: readonly ShadowLayer[]) => layers.map((l) => ({ ...l }));

/** Box Shadow Generator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('css-shadow', copy);
  const [layers, setLayers] = createSignal<ShadowLayer[]>(clone(BOX_SHADOW_PRESETS.find((p) => p.name === START)!.layers));
  const [fill, setFill] = createSignal('#ffffff');
  const [radius, setRadius] = createSignal(16);

  const value = () => boxShadowValue(layers());
  const current = () => BOX_SHADOW_PRESETS.find((p) => JSON.stringify(p.layers) === JSON.stringify(layers()))?.name ?? null;

  return (
    <main class="mx-auto max-w-5xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="css-shadow" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CssGenTool
        id="box-shadow"
        code={() => cssRule('.shadow', [`box-shadow: ${value()}`])}
        preview={() => ({
          html: '<div class="box"></div>',
          css: `.box{width:60%;max-width:240px;aspect-ratio:3/2;background:${fill()};border-radius:${radius()}px;box-shadow:${value()}}`,
        })}
        previewControls={
          <div class="grid gap-3 sm:grid-cols-2">
            <ColorField id="shadow-fill" label="Box colour" value={fill()} onChange={setFill} />
            <RangeField id="shadow-radius" label="Box corners" value={radius()} min={0} max={80} unit="px" onChange={setRadius} />
          </div>
        }
      >
        <PresetPicker
          legend="Start from a look"
          names={BOX_SHADOW_PRESETS.map((p) => p.name)}
          current={current()}
          onPick={(name) => setLayers(clone(BOX_SHADOW_PRESETS.find((p) => p.name === name)!.layers))}
        />
        <ShadowLayersEditor id="box-layer" layers={layers()} onChange={setLayers} box newColor="#0f172a" />
      </CssGenTool>
      <ToolContent route="css-shadow" copy={copy} />
    </main>
  );
}
