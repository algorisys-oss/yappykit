import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CalcSelect } from '../../components/CalcExtras';
import { Preview } from '../previews/viewport-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { formatNumber, parseNumber, parseOptional } from '@core/calc/number';
import { parseLength } from '@core/css/length';
import { viewportConvert, VIEWPORT_UNITS, type ViewportUnit } from '@core/css/viewport-units';
import copy from '../../catalogue/viewport-calculator/copy';

/** Viewport sizes in CSS pixels, which is what vw and vh are measured against. */
const SCREENS = [
  { value: '390x844', label: 'Phone, 390 x 844 (iPhone 12 to 14)' },
  { value: '430x932', label: 'Large phone, 430 x 932 (iPhone 14 Pro Max)' },
  { value: '412x915', label: 'Android phone, 412 x 915 (Pixel 7)' },
  { value: '820x1180', label: 'Tablet, 820 x 1180 (iPad Air)' },
  { value: '1366x768', label: 'Laptop, 1366 x 768' },
  { value: '1440x900', label: 'Laptop, 1440 x 900' },
  { value: '1920x1080', label: 'Desktop, 1920 x 1080' },
  { value: 'custom', label: 'My own size' },
] as const;

type ScreenKey = (typeof SCREENS)[number]['value'];

const px = (n: number) => `${formatNumber(n)}px`;
const num = (n: number, unit: string) => `${formatNumber(n, 3)}${unit}`;

/** Viewport Unit Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('viewport-calculator', copy);
  const [screen, setScreen] = createSignal<ScreenKey>('390x844');
  const [width, setWidth] = createSignal('390');
  const [height, setHeight] = createSignal('844');
  const [bars, setBars] = createSignal('');
  const [length, setLength] = createSignal('50vw');

  function pick(key: ScreenKey) {
    setScreen(key);
    if (key === 'custom') return;
    const [w, h] = key.split('x');
    setWidth(w!);
    setHeight(h!);
  }

  function compute(): CalcSection[] | null {
    const len = parseLength<ViewportUnit>(length(), VIEWPORT_UNITS);
    if (!len) return null;
    const s = {
      width: parseNumber(width(), 'Viewport width', { min: 1, max: 100000 }),
      height: parseNumber(height(), 'Viewport height', { min: 1, max: 100000 }),
      bars: parseOptional(bars(), 'Browser bars', 0, { min: 0, max: 100000 }),
    };
    const r = viewportConvert(len, s);
    const moving = s.bars > 0;
    const asked = `${formatNumber(len.value, 3)}${len.unit}`;
    const first: CalcSection = {
      title: `${asked} on a ${formatNumber(s.width)} x ${formatNumber(s.height)} screen`,
      rows: [
        len.unit === 'dvh' && moving
          ? { label: 'In pixels', value: `${px(r.px)} to ${px(r.pxHidden)}`, hint: `${px(r.px)} while the browser bars show, ${px(r.pxHidden)} once they hide.` }
          : { label: 'In pixels', value: px(r.px) },
      ],
    };
    const rows = [
      { label: 'vw', value: num(r.vw, 'vw'), hint: 'Hundredths of the width.' },
      { label: 'vh', value: num(r.vh, 'vh'), hint: 'Hundredths of the height with the bars hidden, as current browsers measure it.' },
      { label: 'vmin', value: num(r.vmin, 'vmin'), hint: 'Hundredths of the shorter side.' },
      { label: 'vmax', value: num(r.vmax, 'vmax'), hint: 'Hundredths of the longer side.' },
    ];
    if (moving) {
      rows.push(
        { label: 'svh', value: num(r.svh, 'svh'), hint: 'Hundredths of the height with the bars showing.' },
        { label: 'lvh', value: num(r.lvh, 'lvh'), hint: 'Hundredths of the height with the bars hidden.' },
        { label: 'dvh', value: `${num(r.dvh.shown, 'dvh')} to ${num(r.dvh.hidden, 'dvh')}`, hint: 'Follows the bars as they come and go.' },
      );
    }
    return [
      first,
      {
        title: `${px(r.px)} in every unit`,
        rows,
        note: moving
          ? undefined
          : 'With no browser bars set, svh, lvh and dvh all equal vh. Set the bar height to see them apart.',
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="viewport-calculator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="viewport" compute={compute} empty="Type a length, such as 50vw or 300px.">
        <CalcField
          id="viewport-length"
          label="Length"
          value={length()}
          onInput={setLength}
          placeholder="50vw"
          hint="A number with px, vw, vh, vmin, vmax, svh, lvh or dvh. A bare number is read as pixels."
        />
        <CalcSelect id="viewport-screen" label="Screen" value={screen()} onChange={pick} options={SCREENS} />
        <div class="grid gap-4 sm:grid-cols-3">
          <CalcField id="viewport-width" label="Viewport width (px)" value={width()} onInput={(v) => { setScreen('custom'); setWidth(v); }} inputMode="decimal" />
          <CalcField id="viewport-height" label="Viewport height (px)" value={height()} onInput={(v) => { setScreen('custom'); setHeight(v); }} inputMode="decimal" hint="With the browser bars hidden." />
          <CalcField
            id="viewport-bars"
            label="Browser bars (px)"
            value={bars()}
            onInput={setBars}
            inputMode="decimal"
            placeholder="0"
            hint="Height of the bars that slide away on a phone."
          />
        </div>
      </CalcTool>
      <ToolContent route="viewport-calculator" copy={copy} />
    </main>
  );
}
