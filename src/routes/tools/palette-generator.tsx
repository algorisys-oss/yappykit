import { createMemo, createSignal, For, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { ColorField, TextField, useCopy } from '../../components/DesignControls';
import { Preview } from '../previews/palette-generator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { readableTextOn, toHex, toHslCss, toRgbCss, type Rgb } from '@core/color/palette';
import { parseColor } from '@core/color/parse';
import { buildPalette, cssVariables, variableName } from '@core/color/harmony';
import copy from '../../catalogue/palette-generator/copy';

/** Palette Generator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('palette-generator', copy);
  const [base, setBase] = createSignal('#3b82f6');
  const [name, setName] = createSignal('brand');
  const { copied, copy: copyText } = useCopy();

  const palette = createMemo(() => {
    const c = parseColor(base());
    return c ? buildPalette(c.rgb) : null;
  });
  const css = () => (palette() ? cssVariables(palette()!, name()) : '');
  const v = () => variableName(name());

  const groups = () => {
    const p = palette();
    if (!p) return [];
    return [
      { title: 'Tints', note: 'Mixed with white', items: p.tints.map((t) => ({ rgb: t.rgb, label: `${t.pct}% white`, varName: `${v()}-tint-${t.pct}` })) },
      { title: 'Shades', note: 'Mixed with black', items: p.shades.map((t) => ({ rgb: t.rgb, label: `${t.pct}% black`, varName: `${v()}-shade-${t.pct}` })) },
      {
        title: 'Harmonies',
        note: 'Turned round the colour wheel',
        items: [
          { rgb: p.complementary, label: 'Complementary, 180°', varName: `${v()}-complement` },
          { rgb: p.analogous[0], label: 'Analogous, -30°', varName: `${v()}-analogous-1` },
          { rgb: p.analogous[1], label: 'Analogous, +30°', varName: `${v()}-analogous-2` },
          { rgb: p.triadic[0], label: 'Triadic, +120°', varName: `${v()}-triadic-1` },
          { rgb: p.triadic[1], label: 'Triadic, +240°', varName: `${v()}-triadic-2` },
        ],
      },
    ];
  };

  const quiet = 'inline-flex min-h-11 items-center rounded border border-border bg-transparent px-3 text-sm font-medium text-fg transition hover:border-accent';

  const Swatch = (s: { rgb: Rgb; label: string; varName: string }) => {
    const hex = toHex(s.rgb);
    return (
      <li class="overflow-hidden rounded border border-border">
        <div class="flex h-16 items-end p-2 font-mono text-xs" style={{ 'background-color': hex, color: toHex(readableTextOn(s.rgb)) }}>
          {s.label}
        </div>
        <div class="flex items-center justify-between gap-2 p-2">
          <div class="min-w-0 font-mono text-xs text-fg">
            <p class="m-0 font-bold">{hex}</p>
            <p class="m-0 truncate text-muted">--{s.varName}</p>
          </div>
          <button type="button" class={quiet} onClick={() => void copyText(s.varName, hex)} aria-label={`Copy ${hex}`}>
            {copied() === s.varName ? 'Copied' : 'Copy'}
          </button>
        </div>
      </li>
    );
  };

  return (
    <main class="mx-auto max-w-4xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="palette-generator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8 space-y-6">
        <div class="grid gap-4 rounded border border-border bg-surface p-4 sm:grid-cols-2">
          <ColorField id="palette-base" label="Your colour" value={base()} onChange={setBase} />
          <TextField id="palette-name" label="Variable name" value={name()} onInput={setName} placeholder="brand" mono />
        </div>

        <Show
          when={palette()}
          fallback={
            <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
              Type the colour as a hex code such as #3b82f6, or as rgb() or hsl().
            </p>
          }
        >
          {(p) => (
            <>
              <div class="flex flex-wrap items-center gap-4 rounded border border-border p-4">
                <span class="h-16 w-16 shrink-0 rounded border border-border" style={{ 'background-color': toHex(p().base) }} />
                <div class="font-mono text-sm text-fg">
                  <p id="palette-base-hex" class="m-0 text-lg font-bold">{toHex(p().base)}</p>
                  <p class="m-0 text-muted">{toRgbCss(p().base)}</p>
                  <p class="m-0 text-muted">{toHslCss(p().base)}</p>
                </div>
              </div>
              <For each={groups()}>
                {(g) => (
                  <section>
                    <h2 class="m-0 mb-2 text-base font-bold">
                      {g.title} <span class="text-sm font-normal text-muted">{g.note}</span>
                    </h2>
                    <ul class="m-0 grid list-none gap-3 p-0 sm:grid-cols-3 lg:grid-cols-5">
                      <For each={g.items}>{(s) => <Swatch {...s} />}</For>
                    </ul>
                  </section>
                )}
              </For>
              <div>
                <label class="mb-2 block text-sm font-medium" for="palette-css">
                  CSS variables
                </label>
                <textarea
                  id="palette-css"
                  readOnly
                  rows={16}
                  value={css()}
                  spellcheck={false}
                  class="box-border w-full rounded border border-border bg-surface p-3 font-mono text-sm text-fg"
                />
                <div class="mt-3">
                  <Button onClick={() => void copyText('css', css())}>{copied() === 'css' ? 'Copied' : 'Copy CSS'}</Button>
                </div>
              </div>
            </>
          )}
        </Show>
      </div>
      <ToolContent route="palette-generator" copy={copy} />
    </main>
  );
}
