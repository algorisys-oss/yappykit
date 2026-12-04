import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CalcSelect } from '../../components/CalcExtras';
import { Preview } from '../previews/resolution-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { formatNumber, parseOptional } from '@core/calc/number';
import { describeResolution, pixelDensity, printSize } from '@core/units/resolution';
import { parseResolution, screenSize } from '@core/units/resolution-input';
import copy from '../../catalogue/resolution-calculator/copy';

/** Print quality by what the print is for, rather than a bare dpi number. */
const PRINT = [
  { value: '300', label: '300 dpi: photo prints, seen up close' },
  { value: '240', label: '240 dpi: good photo prints' },
  { value: '150', label: '150 dpi: posters, seen from a step back' },
  { value: '100', label: '100 dpi: banners, seen from across a room' },
] as const;

type Dpi = (typeof PRINT)[number]['value'];

const pair = (a: number, b: number, unit: string) => `${formatNumber(a)} × ${formatNumber(b)} ${unit}`;

/** Resolution Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('resolution-calculator', copy);
  const [size, setSize] = createSignal('1920 x 1080');
  const [diagonal, setDiagonal] = createSignal('24');
  const [dpi, setDpi] = createSignal<Dpi>('300');

  function compute(): CalcSection[] | null {
    const res = parseResolution(size());
    if (!res) return null;
    const { width, height } = res;
    const d = describeResolution(width, height);
    const sections: CalcSection[] = [
      {
        title: 'The picture',
        rows: [
          { label: 'Pixels', value: d.pixels.toLocaleString('en-US'), hint: `${width.toLocaleString('en-US')} wide by ${height.toLocaleString('en-US')} high` },
          { label: 'Megapixels', value: `${formatNumber(d.megapixels)} MP` },
          {
            label: 'Aspect ratio',
            value: d.aspect.common ?? d.aspect.exact,
            hint: `Exactly ${d.aspect.exact}, which is ${d.aspect.decimal}:1.`,
          },
        ],
      },
    ];
    const inches = parseOptional(diagonal(), 'Screen size', 0, { min: 0, max: 1000 });
    if (inches > 0) {
      const s = screenSize(width, height, inches);
      sections.push({
        title: `On a ${formatNumber(inches, 1)}-inch screen`,
        rows: [
          { label: 'Pixel density', value: `${formatNumber(pixelDensity(width, height, inches), 1)} PPI` },
          { label: 'Visible area', value: pair(s.widthIn, s.heightIn, 'in'), hint: pair(s.widthCm, s.heightCm, 'cm') },
        ],
        note: 'Screen sizes are measured corner to corner. This assumes square pixels, as nearly every screen has.',
      });
    }
    const p = printSize(width, height, Number(dpi()));
    sections.push({
      title: `In print at ${dpi()} dpi`,
      rows: [
        { label: 'Largest sharp print', value: pair(p.widthIn, p.heightIn, 'in'), hint: pair(p.widthCm, p.heightCm, 'cm') },
      ],
      note: 'Bigger prints are possible, with fewer dots per inch. Whether that shows depends on how close people stand.',
    });
    return sections;
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="resolution-calculator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="resolution" compute={compute} empty="Type a resolution, such as 1920 x 1080.">
        <CalcField
          id="resolution-size"
          label="Resolution"
          value={size()}
          onInput={setSize}
          placeholder="1920 x 1080"
          hint="Width by height in pixels, or a name such as 1080p or 4K."
        />
        <div class="grid gap-4 sm:grid-cols-2">
          <CalcField
            id="resolution-diagonal"
            label="Screen size in inches (optional)"
            value={diagonal()}
            onInput={setDiagonal}
            inputMode="decimal"
            placeholder="24"
            hint="Corner to corner. Leave it blank for a photo."
          />
          <CalcSelect id="resolution-dpi" label="Print for" value={dpi()} onChange={setDpi} options={PRINT} />
        </div>
      </CalcTool>
      <ToolContent route="resolution-calculator" copy={copy} />
    </main>
  );
}
