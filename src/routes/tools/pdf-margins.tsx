import { createSignal, Show } from 'solid-js';
import PdfStampTool, { Choice } from '../../components/PdfStampTool';
import { CheckField, NumberField } from '../../components/DesignControls';
import { Preview } from '../previews/pdf-margins';
import copy from '../../catalogue/pdf-margins/copy';
import { mm } from '@core/pdf/stamp/layout';
import type { Margins } from '@core/pdf/stamp/geometry';

/**
 * Add Margins to a PDF (English only; see src/catalogue). The visitor says
 * what the space is for; the millimetres follow. The page grows around the
 * content, which stays at 100%, so nothing is scaled or re-drawn.
 */
const PRESETS = [
  { value: 'binding', label: 'Room to bind', margins: { top: 0, right: 0, bottom: 0, left: 20 }, mirror: true },
  { value: 'notes', label: 'Space for notes', margins: { top: 0, right: 50, bottom: 0, left: 0 }, mirror: false },
  { value: 'border', label: 'Even border', margins: { top: 15, right: 15, bottom: 15, left: 15 }, mirror: false },
  { value: 'custom', label: 'My own sizes', margins: null, mirror: false },
] as const;

type Preset = (typeof PRESETS)[number]['value'];
const MAX_MM = 500;
const toMm = (pt: number) => Math.round((pt * 25.4) / 72);

export default function Tool() {
  const [preset, setPreset] = createSignal<Preset>('binding');
  const [custom, setCustom] = createSignal<Margins>({ ...PRESETS[0].margins });
  const [mirror, setMirror] = createSignal(true);

  const choose = (p: Preset) => {
    setPreset(p);
    const found = PRESETS.find((x) => x.value === p)!;
    if (found.margins) setCustom({ ...found.margins });
    setMirror(found.mirror);
  };
  const side = (k: keyof Margins, v: number) => {
    setCustom({ ...custom(), [k]: v });
    setPreset('custom');
  };
  const problem = () => {
    const m = custom();
    const all = [m.top, m.right, m.bottom, m.left];
    if (all.some((v) => v < 0 || v > MAX_MM)) return `Each margin goes from 0 to ${MAX_MM} mm.`;
    if (all.every((v) => v === 0)) return 'Every margin is 0, so the pages would not change.';
    return '';
  };
  const inPoints = (): Margins => {
    const m = custom();
    return { top: mm(m.top), right: mm(m.right), bottom: mm(m.bottom), left: mm(m.left) };
  };

  return (
    <PdfStampTool
      tool="pdf-margins"
      copy={copy}
      preview={Preview}
      suffix="margins"
      controls={() => (
        <>
          <Choice legend="What the space is for" options={PRESETS} value={preset()} onChange={choose} />
          <div class="grid grid-cols-2 gap-3">
            <NumberField id="margin-top" label="Top" unit="mm" value={custom().top} min={0} onChange={(v) => side('top', v)} />
            <NumberField id="margin-bottom" label="Bottom" unit="mm" value={custom().bottom} min={0} onChange={(v) => side('bottom', v)} />
            <NumberField id="margin-left" label="Left" unit="mm" value={custom().left} min={0} onChange={(v) => side('left', v)} />
            <NumberField id="margin-right" label="Right" unit="mm" value={custom().right} min={0} onChange={(v) => side('right', v)} />
          </div>
          <CheckField
            id="margin-mirror"
            label="Swap left and right on even pages, for double-sided printing"
            checked={mirror()}
            onChange={setMirror}
          />
          <Show when={mirror()}>
            <p class="m-0 text-xs text-muted">
              Even pages print on the back of the sheet, where the spine is on the right, so their left and right margins swap.
            </p>
          </Show>
        </>
      )}
      job={() => problem() || { kind: 'margins', margins: inPoints(), mirror: mirror() }}
      summary={(doc) => {
        if (problem()) return null;
        const p = doc.pages[0]!;
        const m = custom();
        const w = toMm(p.width);
        const h = toMm(p.height);
        return `Page 1 grows from ${w} × ${h} mm to ${toMm(p.width + mm(m.left + m.right))} × ${toMm(p.height + mm(m.top + m.bottom))} mm. The content stays at 100%.`;
      }}
    />
  );
}
