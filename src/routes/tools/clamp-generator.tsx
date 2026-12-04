import { createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CalcSelect, CalcTable } from '../../components/CalcExtras';
import { Preview } from '../previews/clamp-generator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { formatNumber, parseNumber } from '@core/calc/number';
import { cssNumber } from '@core/css/length';
import { fluidClamp, fluidSizeAt, zoomToDouble, type FluidSpec } from '@core/css/fluid';
import copy from '../../catalogue/clamp-generator/copy';

const PROPERTIES = [
  { value: 'font-size', label: 'font-size' },
  { value: 'padding', label: 'padding' },
  { value: 'margin', label: 'margin' },
  { value: 'gap', label: 'gap' },
] as const;

type Property = (typeof PROPERTIES)[number]['value'];

/** Screen widths people design for, for the "what it gives" table. */
const WIDTHS = [320, 375, 414, 768, 1024, 1280, 1440, 1920] as const;

const px = (n: number) => `${formatNumber(n)}px`;

/** CSS clamp() Generator (English only; see src/catalogue). Also serves "responsive font calculator". */
export default function Tool() {
  useSeo('clamp-generator', copy);
  const [minSize, setMinSize] = createSignal('16');
  const [minVw, setMinVw] = createSignal('375');
  const [maxSize, setMaxSize] = createSignal('20');
  const [maxVw, setMaxVw] = createSignal('1280');
  const [root, setRoot] = createSignal('16');
  const [property, setProperty] = createSignal<Property>('font-size');

  const spec = (): FluidSpec => ({
    minSize: parseNumber(minSize(), 'Smallest size', { min: 0.01, max: 10000 }),
    minViewport: parseNumber(minVw(), 'Narrow screen width', { min: 1, max: 100000 }),
    maxSize: parseNumber(maxSize(), 'Largest size', { min: 0.01, max: 10000 }),
    maxViewport: parseNumber(maxVw(), 'Wide screen width', { min: 1, max: 100000 }),
    root: parseNumber(root(), 'Root font size', { min: 1, max: 1000 }),
  });

  /** The spec for the table and sample, or null while the form has an error (CalcTool shows it). */
  const okSpec = () => {
    try {
      const s = spec();
      fluidClamp(s);
      return s;
    } catch {
      return null;
    }
  };

  function compute(): CalcSection[] {
    const s = spec();
    const f = fluidClamp(s);
    const sections: CalcSection[] = [
      {
        title: `${px(s.minSize)} at ${px(s.minViewport)} wide, growing to ${px(s.maxSize)} at ${px(s.maxViewport)}`,
        rows: [
          { label: 'CSS', value: `${property()}: ${f.css};` },
          { label: 'Value only', value: f.css },
        ],
        note:
          s.minSize === s.maxSize
            ? 'Both sizes are the same, so no clamp() is needed.'
            : `Below ${px(s.minViewport)} it stays ${px(s.minSize)}; above ${px(s.maxViewport)} it stays ${px(s.maxSize)}. In between it changes by ${cssNumber(Math.abs(f.slopeVw), 3)}px for every 100px of screen width.`,
      },
    ];
    if (property() === 'font-size') {
      const z = zoomToDouble(s);
      sections.push({
        title: 'Zoom check (WCAG 1.4.4)',
        rows: [
          z.passes
            ? {
                label: 'Text can reach 200%',
                value: `Yes, by ${Math.round(z.zoom! * 100)}% browser zoom`,
                hint:
                  z.zoom! > 3
                    ? 'Safari stops at 300% zoom, so on Safari this text cannot double everywhere. Bring the two sizes closer together.'
                    : 'Checked on every screen from 320 to 3840px wide.',
              }
            : {
                label: 'Text can reach 200%',
                value: 'No, not even at 500% zoom',
                hint: 'The largest size is too far above the smallest. Keep the largest under about 2.5 times the smallest.',
              },
        ],
        note: 'The rem part of the middle value is what grows when someone zooms. A vw-only value cannot grow, so never drop the rem term.',
      });
    }
    return sections;
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="clamp-generator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="clamp" compute={compute}>
        <div class="grid gap-4 sm:grid-cols-2">
          <CalcField id="clamp-min-size" label="Smallest size (px)" value={minSize()} onInput={setMinSize} inputMode="decimal" hint="What it should be on a phone." />
          <CalcField id="clamp-min-vw" label="Narrow screen width (px)" value={minVw()} onInput={setMinVw} inputMode="decimal" hint="375 is a common phone." />
          <CalcField id="clamp-max-size" label="Largest size (px)" value={maxSize()} onInput={setMaxSize} inputMode="decimal" hint="What it should be on a desktop." />
          <CalcField id="clamp-max-vw" label="Wide screen width (px)" value={maxVw()} onInput={setMaxVw} inputMode="decimal" hint="Where it stops growing." />
          <CalcField id="clamp-root" label="Root font size (px)" value={root()} onInput={setRoot} inputMode="decimal" hint="16 unless your CSS changes it." />
          <CalcSelect id="clamp-property" label="Use it for" value={property()} onChange={setProperty} options={PROPERTIES} />
        </div>
      </CalcTool>
      <Show when={okSpec()}>
        {(s) => (
          <>
            <CalcTable
              id="clamp-widths"
              caption="What it gives on common screens"
              headers={['Screen width', 'Size']}
              rows={WIDTHS.map((w) => [px(w), px(fluidSizeAt(s(), w))])}
            />
            <Show when={property() === 'font-size'}>
              <div class="mt-6 rounded border border-border p-4">
                <p class="mb-2 text-xs text-muted">This line uses the clamp() above. Resize the window to watch it change.</p>
                <p class="m-0 text-fg" style={{ 'font-size': fluidClamp(s()).css }}>
                  The quick brown fox jumps over the lazy dog.
                </p>
              </div>
            </Show>
          </>
        )}
      </Show>
      <ToolContent route="clamp-generator" copy={copy} />
    </main>
  );
}
