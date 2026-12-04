import { createMemo, createSignal, For, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import { ColorField, GhostButton } from '../../components/DesignControls';
import { CalcModes } from '../../components/CalcExtras';
import { Preview } from '../previews/contrast-checker';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { toHex, type Rgb } from '@core/color/palette';
import { parseColor, type ParsedColor } from '@core/color/parse';
import { checkContrast, flatten, formatRatio, nearestPassing } from '@core/color/contrast';
import copy from '../../catalogue/contrast-checker/copy';

type Goal = 'normalAA' | 'normalAAA' | 'largeAA' | 'ui';

const GOALS: ReadonlyArray<{ value: Goal; label: string; target: number }> = [
  { value: 'normalAA', label: 'Body text, AA', target: 4.5 },
  { value: 'normalAAA', label: 'Body text, AAA', target: 7 },
  { value: 'largeAA', label: 'Large text, AA', target: 3 },
  { value: 'ui', label: 'Buttons and icons', target: 3 },
];

const WHITE: Rgb = { r: 255, g: 255, b: 255 };

/**
 * Named colours and newer syntaxes are read by asking the browser: a canvas
 * hands back any colour it understands as hex or rgba(), which parseColor reads.
 */
function readColor(text: string): ParsedColor | null {
  const direct = parseColor(text);
  if (direct || typeof document === 'undefined') return direct;
  const ctx = document.createElement('canvas').getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = '#010203';
  ctx.fillStyle = text;
  const out = String(ctx.fillStyle);
  return out === '#010203' && text.trim().toLowerCase() !== '#010203' ? null : parseColor(out);
}

/** Contrast Checker (English only; see src/catalogue). */
export default function Tool() {
  useSeo('contrast-checker', copy);
  const [fgText, setFgText] = createSignal('#999999');
  const [bgText, setBgText] = createSignal('#ffffff');
  const [goal, setGoal] = createSignal<Goal>('normalAA');

  const colors = createMemo(() => {
    const fg = readColor(fgText());
    const bg = readColor(bgText());
    if (!fg || !bg) return null;
    // A see-through background is judged over a white page, and see-through
    // text over that background: what a reader's eye actually receives.
    const bgFlat = bg.alpha < 1 ? flatten(bg.rgb, bg.alpha, WHITE) : bg.rgb;
    const fgFlat = fg.alpha < 1 ? flatten(fg.rgb, fg.alpha, bgFlat) : fg.rgb;
    return { fg: fgFlat, bg: bgFlat, fgAlpha: fg.alpha < 1, bgAlpha: bg.alpha < 1 };
  });

  const result = createMemo(() => {
    const c = colors();
    return c ? checkContrast(c.fg, c.bg) : null;
  });

  const target = () => GOALS.find((g) => g.value === goal())!.target;
  const fixes = createMemo(() => {
    const c = colors();
    if (!c) return null;
    return { text: nearestPassing(c.fg, c.bg, target()), background: nearestPassing(c.bg, c.fg, target()) };
  });

  const rows = () => {
    const r = result();
    if (!r) return [];
    return [
      { name: 'Body text, AA', need: '4.5:1', rule: 'WCAG 1.4.3', pass: r.normalAA },
      { name: 'Body text, AAA', need: '7:1', rule: 'WCAG 1.4.6', pass: r.normalAAA },
      { name: 'Large text, AA', need: '3:1', rule: 'WCAG 1.4.3', pass: r.largeAA },
      { name: 'Large text, AAA', need: '4.5:1', rule: 'WCAG 1.4.6', pass: r.largeAAA },
      { name: 'Buttons, inputs and icons, AA', need: '3:1', rule: 'WCAG 1.4.11', pass: r.ui },
    ];
  };

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="contrast-checker" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8 space-y-6">
        <div class="grid gap-4 rounded border border-border bg-surface p-4 sm:grid-cols-2">
          <ColorField id="contrast-fg" label="Text colour" value={fgText()} onChange={setFgText} />
          <ColorField id="contrast-bg" label="Background colour" value={bgText()} onChange={setBgText} />
          <div class="sm:col-span-2">
            <GhostButton
              onClick={() => {
                const f = fgText();
                setFgText(bgText());
                setBgText(f);
              }}
            >
              Swap colours
            </GhostButton>
          </div>
        </div>

        <Show
          when={colors() && result()}
          fallback={
            <p id="contrast-error" class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
              One of these is not a colour this page can read. Use a hex code such as #1b1f3b, rgb(), hsl() or a CSS colour name.
            </p>
          }
        >
          <section class="space-y-4" aria-live="polite">
            <div class="flex flex-wrap items-center gap-6">
              <div
                class="flex min-h-32 min-w-56 flex-1 flex-col justify-center gap-1 rounded border border-border p-4"
                style={{ 'background-color': toHex(colors()!.bg), color: toHex(colors()!.fg) }}
              >
                <p class="m-0 text-base">Body text at 16 pixels reads like this.</p>
                <p class="m-0 text-2xl font-bold">Large text, 24px</p>
              </div>
              <div>
                <p class="m-0 text-sm text-muted">Contrast ratio</p>
                <p id="contrast-ratio" class="m-0 font-mono text-4xl font-bold text-fg">
                  {formatRatio(result()!.ratio)}:1
                </p>
              </div>
            </div>
            <Show when={colors()!.fgAlpha || colors()!.bgAlpha}>
              <p class="m-0 text-xs text-muted">
                See-through colours are judged as they look: the text blended over the background
                {colors()!.bgAlpha ? ', and the background over a white page' : ''}. Measured as {toHex(colors()!.fg)} on {toHex(colors()!.bg)}.
              </p>
            </Show>
            <table class="w-full border-collapse text-sm">
              <thead>
                <tr class="text-left text-muted">
                  <th class="border-b border-border py-2 font-medium">Used for</th>
                  <th class="border-b border-border py-2 font-medium">Needs</th>
                  <th class="border-b border-border py-2 font-medium">Result</th>
                </tr>
              </thead>
              <tbody>
                <For each={rows()}>
                  {(r) => (
                    <tr>
                      <td class="border-b border-border py-2 text-fg">
                        {r.name} <span class="text-xs text-muted">({r.rule})</span>
                      </td>
                      <td class="border-b border-border py-2 font-mono text-fg">{r.need}</td>
                      <td class={`border-b border-border py-2 font-bold ${r.pass ? 'text-success' : 'text-danger'}`}>{r.pass ? 'Pass' : 'Fail'}</td>
                    </tr>
                  )}
                </For>
              </tbody>
            </table>
          </section>

          <section class="space-y-4 rounded border border-border bg-surface p-4">
            <h2 class="m-0 text-base font-bold">Nearest colours that pass</h2>
            <CalcModes label="What must pass" value={goal()} onChange={setGoal} options={GOALS} />
            <ul class="m-0 grid list-none gap-3 p-0 sm:grid-cols-2">
              <For
                each={[
                  { what: 'text', rgb: fixes()?.text ?? null, on: colors()!.bg, apply: setFgText, ownIs: colors()!.fg },
                  { what: 'background', rgb: fixes()?.background ?? null, on: colors()!.fg, apply: setBgText, ownIs: colors()!.bg },
                ]}
              >
                {(f) => (
                  <li class="space-y-2 rounded border border-border bg-bg p-3">
                    <Show
                      when={f.rgb}
                      fallback={
                        <p class="m-0 text-sm text-fg">
                          No lightness of this {f.what} colour reaches {target()}:1 here. Change the other colour instead.
                        </p>
                      }
                    >
                      {(rgb) => (
                        <>
                          <p class="m-0 text-sm text-muted">Change the {f.what} to</p>
                          <div class="flex items-center gap-3">
                            <span class="h-10 w-10 shrink-0 rounded border border-border" style={{ 'background-color': toHex(rgb()) }} />
                            <p class="m-0 font-mono text-lg font-bold text-fg">{toHex(rgb())}</p>
                          </div>
                          <p class="m-0 text-xs text-muted">
                            {toHex(rgb()) === toHex(f.ownIs)
                              ? `Already passes at ${formatRatio(checkContrast(rgb(), f.on).ratio)}:1.`
                              : `${formatRatio(checkContrast(rgb(), f.on).ratio)}:1, same hue and saturation, only the lightness moved.`}
                          </p>
                          <Show when={toHex(rgb()) !== toHex(f.ownIs)}>
                            <GhostButton onClick={() => f.apply(toHex(rgb()))}>Use {toHex(rgb())}</GhostButton>
                          </Show>
                        </>
                      )}
                    </Show>
                  </li>
                )}
              </For>
            </ul>
          </section>
        </Show>
      </div>
      <ToolContent route="contrast-checker" copy={copy} />
    </main>
  );
}
