import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CssGenTool from '../../components/CssGenTool';
import { ColorField, RangeField, TextField } from '../../components/DesignControls';
import { ContrastReadout, PresetPicker, ShadowLayersEditor } from '../../components/CssGenParts';
import { Preview } from '../previews/text-shadow-generator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { TEXT_SHADOW_PRESETS, textShadowValue, type ShadowLayer } from '@core/css/shadow';
import { contrastOf } from '@core/css/colour';
import { escapeHtml } from '@core/css/escape';
import { cssRule } from '@core/css/rule';
import copy from '../../catalogue/text-shadow-generator/copy';

/** The text and backdrop colours each preset is designed for; a neon glow on white is no glow at all. */
const LOOKS: Record<string, { text: string; page: string }> = {
  'Soft drop': { text: '#1b1f3b', page: '#ffffff' },
  Lifted: { text: '#1b1f3b', page: '#e9ecf5' },
  '3D block': { text: '#e8590c', page: '#fff6e5' },
  Neon: { text: '#ffffff', page: '#15172e' },
  Outline: { text: '#ffffff', page: '#3d5afe' },
  'Hard offset': { text: '#ffffff', page: '#e63e6d' },
  Retro: { text: '#1b1f3b', page: '#fff6e5' },
};

const START = 'Soft drop';
/** WCAG counts 24px and up as large text, which needs 3:1 rather than 4.5:1. */
const LARGE_PX = 24;
const clone = (layers: readonly ShadowLayer[]) => layers.map((l) => ({ ...l }));

/** Text Shadow Generator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('text-shadow-generator', copy);
  const [layers, setLayers] = createSignal<ShadowLayer[]>(clone(TEXT_SHADOW_PRESETS.find((p) => p.name === START)!.layers));
  const [text, setText] = createSignal(LOOKS[START]!.text);
  const [page, setPage] = createSignal(LOOKS[START]!.page);
  const [sample, setSample] = createSignal('Shadow play');
  const [size, setSize] = createSignal(56);

  const value = () => textShadowValue(layers());
  const current = () => TEXT_SHADOW_PRESETS.find((p) => JSON.stringify(p.layers) === JSON.stringify(layers()))?.name ?? null;
  const pick = (name: string) => {
    setLayers(clone(TEXT_SHADOW_PRESETS.find((p) => p.name === name)!.layers));
    const look = LOOKS[name];
    if (look) {
      setText(look.text);
      setPage(look.page);
    }
  };

  return (
    <main class="mx-auto max-w-5xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="text-shadow-generator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CssGenTool
        id="text-shadow"
        backdrops={false}
        code={() => cssRule('.headline', [`color: ${text()}`, `text-shadow: ${value()}`])}
        preview={() => ({
          html: `<p class="t">${escapeHtml(sample())}</p>`,
          css:
            `.stage{background:${page()}}` +
            `.t{margin:0;max-width:100%;overflow-wrap:anywhere;text-align:center;font-size:${size()}px;font-weight:800;line-height:1.1;color:${text()};text-shadow:${value()}}`,
        })}
        previewControls={
          <div class="space-y-3">
            <TextField id="text-shadow-sample" label="Sample text" value={sample()} onInput={setSample} />
            <div class="grid gap-3 sm:grid-cols-2">
              <ColorField id="text-shadow-page" label="Preview background" value={page()} onChange={setPage} />
              <RangeField id="text-shadow-size" label="Text size" value={size()} min={16} max={120} unit="px" onChange={setSize} />
            </div>
          </div>
        }
      >
        <PresetPicker legend="Start from a look" names={TEXT_SHADOW_PRESETS.map((p) => p.name)} current={current()} onPick={pick} />
        <ColorField id="text-shadow-color" label="Text colour" value={text()} onChange={setText} />
        <ContrastReadout label="Text on background, shadow ignored" ratio={contrastOf(text(), page())} need={size() >= LARGE_PX ? 3 : 4.5} textLevel />
        <ShadowLayersEditor id="text-layer" layers={layers()} onChange={setLayers} box={false} />
      </CssGenTool>
      <ToolContent route="text-shadow-generator" copy={copy} />
    </main>
  );
}
