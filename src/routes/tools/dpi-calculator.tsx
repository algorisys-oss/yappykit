import { createSignal, Match, Switch } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CalcModes } from '../../components/CalcExtras';
import { Preview } from '../previews/dpi-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { formatNumber, parseNumber } from '@core/calc/number';
import { printSize } from '@core/units/resolution';
import { parseResolution } from '@core/units/resolution-input';
import { parsePrintSize, pixelsForPrint, printDpi, printQuality, type PrintSize } from '@core/units/print-dpi';
import copy from '../../catalogue/dpi-calculator/copy';

type Mode = 'dpi' | 'size' | 'pixels';

const MODES: ReadonlyArray<{ value: Mode; label: string }> = [
  { value: 'dpi', label: 'DPI of my print' },
  { value: 'size', label: 'How big can I print' },
  { value: 'pixels', label: 'Pixels I need' },
];

const CM_PER_IN = 2.54;
const inches = (w: number, h: number) => `${formatNumber(w)} × ${formatNumber(h)} in`;
const cm = (w: number, h: number) => `${formatNumber(w * CM_PER_IN, 1)} × ${formatNumber(h * CM_PER_IN, 1)} cm`;

function needPixels(text: string) {
  const r = parseResolution(text);
  if (!r) throw new Error('Type the image size in pixels, such as 6000 x 4000.');
  return r;
}

function needPrint(text: string): PrintSize {
  const p = parsePrintSize(text);
  if (!p) throw new Error('Type a print size, such as 8 x 10, 20 x 30 cm or A4.');
  return p;
}

/** DPI & Print Size calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('dpi-calculator', copy);
  const [mode, setMode] = createSignal<Mode>('dpi');
  const [image, setImage] = createSignal('6000 x 4000');
  const [print, setPrint] = createSignal('8 x 10');
  const [dpi, setDpi] = createSignal('300');

  function compute(): CalcSection[] {
    if (mode() === 'pixels') {
      const p = needPrint(print());
      const d = parseNumber(dpi(), 'Dots per inch', { min: 1, max: 10000 });
      const px = pixelsForPrint(p, d);
      return [
        {
          title: `${inches(p.widthIn, p.heightIn)} at ${formatNumber(d)} dpi`,
          rows: [
            { label: 'Pixels needed', value: `${formatNumber(px.width)} × ${formatNumber(px.height)} px`, hint: `${formatNumber((px.width * px.height) / 1e6, 1)} megapixels.` },
            { label: 'That is', value: printQuality(d) },
          ],
          note: 'A picture with fewer pixels still prints at this size, with fewer dots per inch.',
        },
      ];
    }
    const px = needPixels(image());
    if (mode() === 'size') {
      const d = parseNumber(dpi(), 'Dots per inch', { min: 1, max: 10000 });
      const s = printSize(px.width, px.height, d);
      return [
        {
          title: `${formatNumber(px.width)} × ${formatNumber(px.height)} px at ${formatNumber(d)} dpi`,
          rows: [
            { label: 'Print size', value: inches(s.widthIn, s.heightIn), hint: cm(s.widthIn, s.heightIn) },
            { label: 'That is', value: printQuality(d) },
          ],
          note: 'Bigger prints are possible, with fewer dots per inch. Whether that shows depends on how close people stand.',
        },
      ];
    }
    const p = needPrint(print());
    const r = printDpi(px.width, px.height, p);
    const [pw, ph] = r.rotated ? [p.heightIn, p.widthIn] : [p.widthIn, p.heightIn];
    const crop =
      r.crop === null
        ? 'The picture and the paper are the same shape, so nothing is trimmed.'
        : `The picture is ${r.crop === 'width' ? 'wider' : 'taller'} than the paper, so to fill it the ${r.crop === 'width' ? 'left and right edges' : 'top and bottom'} are trimmed.`;
    return [
      {
        title: `${formatNumber(px.width)} × ${formatNumber(px.height)} px on ${inches(pw, ph)}`,
        rows: [
          { label: 'Your print gets', value: `${formatNumber(r.dpi, 0)} dpi`, hint: printQuality(r.dpi) },
          { label: 'Across and down', value: `${formatNumber(r.across, 0)} × ${formatNumber(r.down, 0)} dpi`, hint: 'The lower one counts, because the picture is scaled to fill the paper.' },
        ],
        note: `${r.rotated ? 'The paper is turned to match the picture. ' : ''}${crop}`,
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="dpi-calculator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="dpi" compute={compute}>
        <CalcModes label="What do you want to work out?" value={mode()} onChange={setMode} options={MODES} />
        <div class="grid gap-4 sm:grid-cols-2">
          <Switch>
            <Match when={mode() === 'dpi'}>
              <CalcField id="dpi-image" label="Image size (px)" value={image()} onInput={setImage} hint="Width by height, such as 6000 x 4000." />
              <CalcField id="dpi-print" label="Print size" value={print()} onInput={setPrint} hint="Such as 8 x 10, 20 x 30 cm or A4. Inches unless you say cm or mm." />
            </Match>
            <Match when={mode() === 'size'}>
              <CalcField id="dpi-image-size" label="Image size (px)" value={image()} onInput={setImage} hint="Width by height, such as 6000 x 4000." />
              <CalcField id="dpi-dpi" label="Dots per inch" value={dpi()} onInput={setDpi} inputMode="decimal" hint="300 for photos, 150 for posters." />
            </Match>
            <Match when={mode() === 'pixels'}>
              <CalcField id="dpi-print-px" label="Print size" value={print()} onInput={setPrint} hint="Such as 8 x 10, 20 x 30 cm or A4. Inches unless you say cm or mm." />
              <CalcField id="dpi-dpi-px" label="Dots per inch" value={dpi()} onInput={setDpi} inputMode="decimal" hint="300 for photos, 150 for posters." />
            </Match>
          </Switch>
        </div>
      </CalcTool>
      <p class="mt-4 text-sm text-muted">
        Need megapixels, aspect ratio or screen sharpness too? The{' '}
        <a class="text-accent underline" href="/resolution-calculator">
          Resolution Calculator
        </a>{' '}
        works those out.
      </p>
      <ToolContent route="dpi-calculator" copy={copy} />
    </main>
  );
}
