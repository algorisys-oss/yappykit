import { createMemo, createSignal, For } from 'solid-js';
import { Button, SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import ToolContent from '../tool-content';
import { ColorField, TextField, useCopy } from '../../components/DesignControls';
import { Preview } from '../previews/color-shades';
import { useSeo } from '../../lib/seo';
import { parseHex } from '@core/css/colour';
import { toHex } from '@core/color/palette';
import { formatRatio } from '@core/color/contrast';
import { colorScale, scaleCss, scaleJson, scaleTailwind, tones } from '@core/color/scale';
import copy from '../../catalogue/color-shades/copy';

/**
 * Color Shades Generator (English only; see src/catalogue).
 *
 * One colour in, a full 50 to 950 scale out, evenly spaced to the eye, with
 * the text colour that reads on each swatch. The swatch colours are the
 * user's data, so they are inline styles, not theme tokens.
 */
type Format = 'css' | 'tailwind' | 'json';

export default function Tool() {
  useSeo('color-shades', copy);
  const [base, setBase] = createSignal('#3b82f6');
  const [name, setName] = createSignal('brand');
  const [format, setFormat] = createSignal<Format>('css');
  const { copied, copy: copyText } = useCopy();

  const scale = createMemo(() => colorScale(base()));
  const toneList = createMemo(() => tones(base()));
  const code = () => (format() === 'css' ? scaleCss(scale(), name()) : format() === 'tailwind' ? scaleTailwind(scale(), name()) : scaleJson(scale(), name()));
  const accept = (v: string) => {
    const rgb = parseHex(v);
    if (rgb) setBase(toHex(rgb));
  };

  return (
    <main class="mx-auto max-w-4xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="color-shades" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8 space-y-8">
        <div class="grid gap-4 sm:grid-cols-2">
          <ColorField id="shades-base" label="Your colour" value={base()} onChange={accept} />
          <TextField id="shades-name" label="Name, for the exported code" value={name()} onInput={setName} />
        </div>

        <section aria-labelledby="shades-scale-h">
          <h2 id="shades-scale-h" class="m-0 mb-3 text-lg font-semibold">Scale</h2>
          <ol class="m-0 grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-4 lg:grid-cols-6" data-testid="shades-scale">
            <For each={scale()}>
              {(s) => (
                <li class="overflow-hidden rounded border border-border">
                  <button
                    type="button"
                    onClick={() => void copyText(`s${s.step}`, s.hex)}
                    class="block h-20 w-full cursor-pointer border-0 p-2 text-left font-[inherit]"
                    style={{ background: s.hex, color: s.text === 'black' ? '#000000' : '#ffffff' }}
                    aria-label={`${s.step}: ${s.hex}${s.isBase ? ', your colour' : ''}. Copy`}
                  >
                    <span class="block text-sm font-bold">{s.step}{s.isBase ? ' ★' : ''}</span>
                    <span class="block font-mono text-xs">{copied() === `s${s.step}` ? 'Copied' : s.hex}</span>
                  </button>
                  <p class="m-0 bg-bg px-2 py-1 text-xs text-muted">
                    {s.text === 'black' ? 'Black' : 'White'} text {formatRatio(Math.max(s.onWhite, s.onBlack))}
                  </p>
                </li>
              )}
            </For>
          </ol>
          <p class="m-0 mt-2 text-xs text-muted">★ is your colour, unchanged, at the step nearest its lightness. Click a swatch to copy it.</p>
        </section>

        <section aria-labelledby="shades-tones-h">
          <h2 id="shades-tones-h" class="m-0 mb-3 text-lg font-semibold">Tones</h2>
          <div class="flex flex-wrap gap-2">
            <For each={[{ pct: 0, hex: base() }, ...toneList()]}>
              {(t) => (
                <button
                  type="button"
                  onClick={() => void copyText(`t${t.pct}`, t.hex)}
                  class="h-16 w-24 cursor-pointer rounded border border-border p-2 text-left font-mono text-xs font-[inherit]"
                  style={{ background: t.hex, color: (parseHex(t.hex)!.r * 299 + parseHex(t.hex)!.g * 587 + parseHex(t.hex)!.b * 114) / 1000 > 140 ? '#000000' : '#ffffff' }}
                  aria-label={`${t.pct === 0 ? 'Your colour' : `${t.pct}% toward grey`}: ${t.hex}. Copy`}
                >
                  <span class="block">{t.pct === 0 ? 'Yours' : `${t.pct}% grey`}</span>
                  <span class="block">{copied() === `t${t.pct}` ? 'Copied' : t.hex}</span>
                </button>
              )}
            </For>
          </div>
          <p class="m-0 mt-2 text-xs text-muted">The same lightness with less colour: useful for borders, muted text and disabled states.</p>
        </section>

        <section aria-labelledby="shades-export-h" class="space-y-3">
          <h2 id="shades-export-h" class="m-0 text-lg font-semibold">Export</h2>
          <SegmentedControl
            aria-label="Format"
            options={[
              { value: 'css', label: 'CSS variables' },
              { value: 'tailwind', label: 'Tailwind' },
              { value: 'json', label: 'JSON' },
            ]}
            value={format()}
            onChange={setFormat}
          />
          <textarea readOnly aria-label="Exported scale" value={code()} rows={13} class="box-border w-full rounded border border-border bg-surface p-3 font-mono text-sm text-fg" />
          <Button onClick={() => void copyText('code', code())}>{copied() === 'code' ? 'Copied' : 'Copy code'}</Button>
        </section>
      </div>
      <ToolContent route="color-shades" copy={copy} />
    </main>
  );
}
