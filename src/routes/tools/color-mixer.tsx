import { createMemo, createSignal, For, Index, Show } from 'solid-js';
import { Button, SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import ToolContent from '../tool-content';
import { ColorField, GhostButton, RangeField, useCopy } from '../../components/DesignControls';
import { Preview } from '../previews/color-mixer';
import { useSeo } from '../../lib/seo';
import { parseHex } from '@core/css/colour';
import { toHex, toRgbCss } from '@core/color/palette';
import { colorMixCss, mixColors, type MixPart, type MixSpace } from '@core/color/mixer';
import copy from '../../catalogue/color-mixer/copy';

/**
 * Color Mixer (English only; see src/catalogue).
 *
 * Two to five colours, each with an amount, mixed the way a screen mixes
 * them, with the CSS color-mix() that gives the same result. Mixed colours
 * are the user's data, so swatches are inline styles.
 */
const MAX = 5;

export default function Tool() {
  useSeo('color-mixer', copy);
  const [parts, setParts] = createSignal<MixPart[]>([
    { hex: '#ff0000', weight: 50 },
    { hex: '#0000ff', weight: 50 },
  ]);
  const [space, setSpace] = createSignal<MixSpace>('oklab');
  const { copied, copy: copyText } = useCopy();

  const update = (i: number, p: Partial<MixPart>) => setParts((ps) => ps.map((x, j) => (j === i ? { ...x, ...p } : x)));
  const result = createMemo(() => {
    try {
      return { hex: mixColors(parts(), space()), css: colorMixCss(parts(), space()), error: '' };
    } catch (err) {
      return { hex: '', css: '', error: err instanceof Error ? err.message : 'These colours could not be mixed.' };
    }
  });
  const total = () => parts().reduce((n, p) => n + Math.max(0, p.weight), 0);
  const ink = (hex: string) => {
    const c = parseHex(hex);
    return c && (c.r * 299 + c.g * 587 + c.b * 114) / 1000 > 140 ? '#000000' : '#ffffff';
  };

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="color-mixer" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8 space-y-6">
        <ol class="m-0 list-none space-y-3 p-0">
          <Index each={parts()}>
            {(p, i) => (
              <li class="grid items-end gap-3 rounded border border-border bg-surface p-3 sm:grid-cols-[1fr_1fr_auto]">
                <ColorField id={`mix-color-${i}`} label={`Colour ${i + 1}`} value={p().hex} onChange={(v) => { const c = parseHex(v); if (c) update(i, { hex: toHex(c) }); }} />
                <RangeField id={`mix-amount-${i}`} label={`Amount${total() > 0 ? ` (${Math.round((Math.max(0, p().weight) / total()) * 100)}% of the mix)` : ''}`} value={p().weight} min={0} max={100} onChange={(weight) => update(i, { weight })} />
                <GhostButton onClick={() => setParts((ps) => ps.filter((_, j) => j !== i))} disabled={parts().length <= 2} title={`Remove colour ${i + 1}`}>
                  Remove
                </GhostButton>
              </li>
            )}
          </Index>
        </ol>
        <GhostButton onClick={() => setParts((ps) => [...ps, { hex: '#ffff00', weight: 50 }])} disabled={parts().length >= MAX}>
          Add a colour
        </GhostButton>

        <div class="space-y-2">
          <p class="m-0 text-sm font-bold">Mix like</p>
          <SegmentedControl
            aria-label="Mix like"
            options={[
              { value: 'oklab', label: 'The eye sees it (OKLab)' },
              { value: 'srgb', label: 'Plain RGB average' },
            ]}
            value={space()}
            onChange={setSpace}
          />
        </div>

        <Show when={!result().error} fallback={<p class="m-0 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">{result().error}</p>}>
          <div class="overflow-hidden rounded-lg border border-border" role="status">
            <div class="flex h-10" aria-hidden="true">
              <For each={parts().filter((p) => p.weight > 0)}>{(p) => <div style={{ background: p.hex, flex: String(p.weight) }} />}</For>
            </div>
            <div class="flex h-36 flex-col justify-end p-4" style={{ background: result().hex, color: ink(result().hex) }} data-testid="mix-result">
              <span class="font-mono text-2xl font-bold">{result().hex}</span>
              <span class="font-mono text-sm">{toRgbCss(parseHex(result().hex)!)}</span>
            </div>
          </div>
          <div>
            <label class="mb-2 block text-sm font-medium" for="mix-css">The same mix in CSS</label>
            <input id="mix-css" readOnly value={result().css} class="box-border min-h-11 w-full rounded border border-border bg-surface px-3 font-mono text-sm text-fg" />
          </div>
          <div class="flex flex-wrap gap-2">
            <Button onClick={() => void copyText('hex', result().hex)}>{copied() === 'hex' ? 'Copied' : 'Copy hex'}</Button>
            <GhostButton onClick={() => void copyText('css', result().css)}>{copied() === 'css' ? 'Copied' : 'Copy color-mix()'}</GhostButton>
          </div>
        </Show>
        <p class="m-0 text-xs text-muted">This is how light and screens mix colour, not paint: blue and yellow make grey here, not green.</p>
      </div>
      <ToolContent route="color-mixer" copy={copy} />
    </main>
  );
}
