import { createMemo, createSignal, For, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { Gate } from '../../components/GenerateTool';
import { CalcField } from '../../components/CalcTool';
import { CalcModes } from '../../components/CalcExtras';
import { Preview } from '../previews/random-color';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseNumber } from '@core/calc/number';
import { toHex, toHslCss, toRgbCss } from '@core/color/palette';
import { MAX_COLORS, randomColors, type ColorStyle } from '@core/generate/random-color';
import copy from '../../catalogue/random-color/copy';

const STYLES: ReadonlyArray<{ value: ColorStyle; label: string }> = [
  { value: 'any', label: 'Any colour' },
  { value: 'pastel', label: 'Pastel' },
  { value: 'vivid', label: 'Vivid' },
  { value: 'dark', label: 'Dark' },
];

const NAMES: Record<ColorStyle, string> = { any: 'random', pastel: 'pastel', vivid: 'vivid', dark: 'dark' };

/** Random Color Generator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('random-color', copy);
  const [style, setStyle] = createSignal<ColorStyle>('any');
  const [count, setCount] = createSignal('6');
  const [round, setRound] = createSignal(0);
  const [copied, setCopied] = createSignal<string | null>(null);

  const result = createMemo(() => {
    round();
    try {
      const n = parseNumber(count(), 'How many', { integer: true, min: 1, max: MAX_COLORS });
      return { colors: randomColors(style(), n), error: '' };
    } catch (err) {
      return { colors: [], error: err instanceof Error ? err.message : 'Those colours could not be made.' };
    }
  });
  const hexes = () => result().colors.map(toHex).join('\n');

  async function copyText(key: string, text: string) {
    await navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied((k) => (k === key ? null : k)), 1500);
  }

  const quiet = 'inline-flex min-h-11 items-center rounded border border-border bg-transparent px-3 text-sm font-medium text-fg transition hover:border-accent';

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="random-color" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <Gate tool="random-color">
        <div class="mt-8 space-y-6">
          <div class="space-y-4 rounded border border-border bg-surface p-4">
            <CalcModes label="What kind of colour" value={style()} onChange={setStyle} options={STYLES} />
            <div class="sm:max-w-48">
              <CalcField id="random-color-count" label="How many" value={count()} onInput={setCount} inputMode="numeric" hint={`Up to ${MAX_COLORS}.`} />
            </div>
          </div>
          <Button onClick={() => setRound((n) => n + 1)}>New colours</Button>

          <Show when={result().error}>
            <p id="random-color-error" class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
              {result().error}
            </p>
          </Show>

          <Show when={result().colors.length > 0}>
            <section class="space-y-4">
              <h2 class="m-0 text-base font-bold">
                {result().colors.length} {NAMES[style()]} {result().colors.length === 1 ? 'colour' : 'colours'}
              </h2>
              <ul class="m-0 grid list-none gap-3 p-0 sm:grid-cols-2">
                <For each={result().colors}>
                  {(c) => {
                    const hex = toHex(c);
                    return (
                      <li class="overflow-hidden rounded border border-border">
                        <div class="h-20" style={{ 'background-color': hex }} role="img" aria-label={`Swatch of ${hex}`} />
                        <div class="flex items-center justify-between gap-2 p-3">
                          <div class="min-w-0 font-mono text-sm text-fg">
                            <p class="m-0 font-bold">{hex}</p>
                            <p class="m-0 text-xs text-muted">{toRgbCss(c)}</p>
                            <p class="m-0 text-xs text-muted">{toHslCss(c)}</p>
                          </div>
                          <button type="button" class={quiet} onClick={() => void copyText(hex, hex)} aria-label={`Copy ${hex}`}>
                            {copied() === hex ? 'Copied' : 'Copy'}
                          </button>
                        </div>
                      </li>
                    );
                  }}
                </For>
              </ul>
              <div>
                <div class="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <label class="block text-sm font-medium" for="random-color-all">
                    All hex codes
                  </label>
                  <button type="button" class={quiet} onClick={() => void copyText('all', hexes())} aria-label="Copy all hex codes">
                    {copied() === 'all' ? 'Copied' : 'Copy all'}
                  </button>
                </div>
                <textarea
                  id="random-color-all"
                  readOnly
                  rows={Math.min(result().colors.length, 8)}
                  value={hexes()}
                  spellcheck={false}
                  class="box-border w-full rounded border border-border bg-bg p-3 font-mono text-sm text-fg"
                />
              </div>
            </section>
          </Show>
        </div>
      </Gate>
      <ToolContent route="random-color" copy={copy} />
    </main>
  );
}
