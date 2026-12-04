import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcRow, type CalcSection } from '../../components/CalcTool';
import { CalcTable } from '../../components/CalcExtras';
import { Preview } from '../previews/aspect-ratio';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { formatNumber, parseOptional } from '@core/calc/number';
import { simplifyRatio } from '@core/maths/ratio';
import { parseRatio } from '@core/maths/ratio-input';
import { aspectRatio } from '@core/units/resolution';
import { parseResolution } from '@core/units/resolution-input';
import { COMMON_RATIOS, nearestExact, solveAspect } from '@core/units/aspect-fit';
import copy from '../../catalogue/aspect-ratio/copy';

const size = (w: number, h: number) => `${formatNumber(w)} × ${formatNumber(h)}`;

/** A ratio as typed, "16:9", or a size, "1920 x 1080", which stands for its own ratio. */
function readRatio(text: string): number[] | null {
  if (text.trim() === '') return null;
  if (/[x×*]|\bby\b/i.test(text)) {
    const r = parseResolution(text);
    return r ? [r.width, r.height] : null;
  }
  const parts = parseRatio(text);
  if (parts.length !== 2) throw new Error('Use a ratio of two parts, width to height, such as 16:9.');
  return parts;
}

/** Aspect Ratio Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('aspect-ratio', copy);
  const [ratio, setRatio] = createSignal('16:9');
  const [width, setWidth] = createSignal('1280');
  const [height, setHeight] = createSignal('');

  function compute(): CalcSection[] | null {
    const parts = readRatio(ratio());
    if (!parts) return null;
    const [rw, rh] = simplifyRatio(parts) as [number, number];
    const decimal = parts[0]! / parts[1]!;
    const sections: CalcSection[] = [
      {
        title: `The ratio ${rw}:${rh}`,
        rows: [
          { label: 'Simplest form', value: `${rw}:${rh}`, hint: `${formatNumber(decimal, 4)}:1 as a decimal.` },
          { label: 'CSS', value: `aspect-ratio: ${rw} / ${rh};` },
        ],
      },
    ];
    const w = parseOptional(width(), 'Width', 0, { min: 0, max: 1e7 });
    const h = parseOptional(height(), 'Height', 0, { min: 0, max: 1e7 });
    if (w > 0 && h > 0) {
      const fromW = solveAspect(parts, 'width', w);
      const rows: CalcRow[] = [
        Math.abs(fromW.height - h) < 0.5
          ? { label: 'Your size', value: size(w, h), hint: `Matches ${rw}:${rh}.` }
          : {
              label: 'Your size',
              value: size(w, h),
              hint: `Does not match ${rw}:${rh}. At this width it would be ${size(w, fromW.height)}; at this height, ${size(solveAspect(parts, 'height', h).width, h)}.`,
            },
      ];
      if (Number.isInteger(w) && Number.isInteger(h)) {
        const own = aspectRatio(w, h);
        rows.push({ label: 'Its own ratio', value: own.common ?? own.exact, hint: `Exactly ${own.exact}.` });
      }
      sections.push({ title: 'Your width and height', rows });
      return sections;
    }
    if (w > 0 || h > 0) {
      const side = w > 0 ? 'width' : 'height';
      const known = w > 0 ? w : h;
      const s = solveAspect(parts, side, known);
      const missing = side === 'width' ? 'Height' : 'Width';
      const rows: CalcRow[] = [
        {
          label: missing,
          value: formatNumber(side === 'width' ? s.height : s.width, 3),
          hint: s.exact ? undefined : 'Not a whole pixel. Round it, or pick one of the exact sizes below.',
        },
        { label: 'Size', value: size(s.width, s.height) },
      ];
      if (!s.exact) {
        const near = nearestExact(parts, side, known);
        rows.push(
          { label: 'Nearest exact, smaller', value: size(near.below.width, near.below.height) },
          { label: 'Nearest exact, larger', value: size(near.above.width, near.above.height) },
        );
      }
      sections.push({ title: `Fit ${rw}:${rh} to a ${side} of ${formatNumber(known, 3)}`, rows });
    }
    return sections;
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="aspect-ratio" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="aspect" compute={compute} empty="Type a ratio, such as 16:9, or a size, such as 1920 x 1080.">
        <CalcField
          id="aspect-ratio"
          label="Ratio"
          value={ratio()}
          onInput={setRatio}
          placeholder="16:9"
          hint="Width to height, such as 16:9 or 1.91:1, or a size such as 1920 x 1080."
        />
        <div class="grid gap-4 sm:grid-cols-2">
          <CalcField id="aspect-width" label="Width" value={width()} onInput={setWidth} inputMode="decimal" hint="Leave one side blank to work it out." />
          <CalcField id="aspect-height" label="Height" value={height()} onInput={setHeight} inputMode="decimal" placeholder="?" />
        </div>
      </CalcTool>
      <CalcTable
        id="aspect-common"
        caption="Common aspect ratios"
        headers={['Ratio', 'Used for', 'Example size']}
        rows={COMMON_RATIOS.map((r) => [r.label, r.use, size(r.example[0], r.example[1])])}
      />
      <p class="mt-4 text-sm text-muted">
        Want megapixels, pixel density or print size for a resolution? The{' '}
        <a class="text-accent underline" href="/resolution-calculator">
          Resolution Calculator
        </a>{' '}
        works those out.
      </p>
      <ToolContent route="aspect-ratio" copy={copy} />
    </main>
  );
}
