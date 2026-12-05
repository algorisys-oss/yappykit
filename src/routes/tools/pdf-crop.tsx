import { createSignal } from 'solid-js';
import PdfStampTool, { Choice, type OpenDoc } from '../../components/PdfStampTool';
import { GhostButton, NumberField, TextField } from '../../components/DesignControls';
import { Preview } from '../previews/pdf-crop';
import copy from '../../catalogue/pdf-crop/copy';
import { mm } from '@core/pdf/stamp/layout';
import { parsePageRanges } from '@core/pdf/split';
import type { Margins } from '@core/pdf/stamp/geometry';

/**
 * Crop PDF Pages (English only; see src/catalogue). The box to keep is set by
 * dragging on the page or by typing how much to trim from each side; both
 * edit the same four margins. The preview shows the ORIGINAL page with the
 * kept area outlined, because a preview of the cropped page alone would give
 * nothing to drag against.
 *
 * Cropping sets the CropBox. The trimmed content stays in the file, hidden,
 * which the copy says plainly.
 */
type Side = keyof Margins;
const NONE: Margins = { top: 0, right: 0, bottom: 0, left: 0 };
const toMm = (pt: number) => (pt * 25.4) / 72;
/** Half a millimetre: finer than a drag can aim, coarse enough to read. */
const roundMm = (n: number) => Math.round(n * 2) / 2;

export default function Tool() {
  const [margins, setMargins] = createSignal<Margins>({ ...NONE });
  const [scope, setScope] = createSignal<'all' | 'some'>('all');
  const [spec, setSpec] = createSignal('1');

  const side = (k: Side, v: number) => setMargins({ ...margins(), [k]: v });
  const pages = (doc: OpenDoc) => (scope() === 'all' ? { pages: doc.pages.map((_, i) => i + 1), error: null } : parsePageRanges(spec(), doc.pageCount));
  const inPoints = (): Margins => {
    const m = margins();
    return { top: mm(m.top), right: mm(m.right), bottom: mm(m.bottom), left: mm(m.left) };
  };

  const problem = (doc: OpenDoc) => {
    const m = margins();
    if ([m.top, m.right, m.bottom, m.left].some((v) => v < 0)) return 'A margin cannot be less than 0 mm.';
    if (m.top + m.right + m.bottom + m.left === 0) return 'Drag on the page, or type how much to trim from a side.';
    const chosen = pages(doc);
    if (chosen.error === 'empty') return 'Say which pages to crop, for example 1-3, 5.';
    if (chosen.error === 'syntax') return 'Write the pages as numbers and ranges, for example 1-3, 5.';
    if (chosen.error) return `This PDF has ${doc.pageCount} pages. Pick pages from 1 to ${doc.pageCount}.`;
    const p = inPoints();
    for (const n of chosen.pages) {
      const page = doc.pages[n - 1]!;
      if (page.width - p.left - p.right < 1 || page.height - p.top - p.bottom < 1) return `Those margins leave nothing of page ${n}. Make them smaller.`;
    }
    return '';
  };

  /** The drag box on the shown page, in points from its top-left, as SVG draws. */
  const overlay = (view: { width: number; height: number }) => {
    let svg!: SVGSVGElement;
    let from: { x: number; y: number } | null = null;
    const at = (e: PointerEvent) => {
      const r = svg.getBoundingClientRect();
      const clamp = (v: number, max: number) => Math.min(max, Math.max(0, v));
      return { x: clamp(((e.clientX - r.left) / r.width) * view.width, view.width), y: clamp(((e.clientY - r.top) / r.height) * view.height, view.height) };
    };
    const drag = (e: PointerEvent) => {
      if (!from) return;
      const to = at(e);
      setMargins({
        left: roundMm(toMm(Math.min(from.x, to.x))),
        top: roundMm(toMm(Math.min(from.y, to.y))),
        right: roundMm(toMm(view.width - Math.max(from.x, to.x))),
        bottom: roundMm(toMm(view.height - Math.max(from.y, to.y))),
      });
    };
    const keep = () => {
      const p = inPoints();
      return { x: p.left, y: p.top, width: Math.max(0, view.width - p.left - p.right), height: Math.max(0, view.height - p.top - p.bottom) };
    };
    return (
      <svg
        ref={svg}
        viewBox={`0 0 ${view.width} ${view.height}`}
        preserveAspectRatio="none"
        role="img"
        aria-label="The area to keep. Drag across the page to draw a new one."
        class="block h-full w-full cursor-crosshair touch-none text-fg"
        onPointerDown={(e) => {
          svg.setPointerCapture(e.pointerId);
          from = at(e);
        }}
        onPointerMove={drag}
        onPointerUp={(e) => {
          drag(e);
          from = null;
        }}
      >
        <path
          fill="currentColor"
          fill-opacity="0.45"
          fill-rule="evenodd"
          d={`M0 0H${view.width}V${view.height}H0Z M${keep().x} ${keep().y}h${keep().width}v${keep().height}h${-keep().width}Z`}
        />
        <rect
          x={keep().x}
          y={keep().y}
          width={keep().width}
          height={keep().height}
          fill="none"
          stroke="var(--zen-color-primary)"
          stroke-width="2"
          vector-effect="non-scaling-stroke"
        />
      </svg>
    );
  };

  return (
    <PdfStampTool
      tool="pdf-crop"
      copy={copy}
      preview={Preview}
      suffix="crop"
      original
      overlay={overlay}
      controls={() => (
        <>
          <p class="m-0 text-sm text-muted">Drag across the page to draw the area to keep, or type how much to trim from each side.</p>
          <div class="grid grid-cols-2 gap-3">
            <NumberField id="crop-top" label="Trim top" unit="mm" value={margins().top} min={0} onChange={(v) => side('top', v)} />
            <NumberField id="crop-bottom" label="Trim bottom" unit="mm" value={margins().bottom} min={0} onChange={(v) => side('bottom', v)} />
            <NumberField id="crop-left" label="Trim left" unit="mm" value={margins().left} min={0} onChange={(v) => side('left', v)} />
            <NumberField id="crop-right" label="Trim right" unit="mm" value={margins().right} min={0} onChange={(v) => side('right', v)} />
          </div>
          <GhostButton onClick={() => setMargins({ ...NONE })}>Clear the crop</GhostButton>
          <Choice
            legend="Pages to crop"
            options={[
              { value: 'all', label: 'Every page' },
              { value: 'some', label: 'Some pages' },
            ]}
            value={scope()}
            onChange={setScope}
          />
          {scope() === 'some' && <TextField id="crop-pages" label="Pages, for example 1-3, 5" value={spec()} onInput={setSpec} mono />}
        </>
      )}
      job={(doc) => problem(doc) || { kind: 'crop', margins: inPoints(), pages: pages(doc).pages }}
      summary={(doc) => {
        if (problem(doc)) return null;
        const p = inPoints();
        const first = doc.pages[pages(doc).pages[0]! - 1]!;
        const w = Math.round(toMm(first.width - p.left - p.right));
        const h = Math.round(toMm(first.height - p.top - p.bottom));
        const n = pages(doc).pages.length;
        return `${n === doc.pageCount ? 'Every page' : n === 1 ? '1 page' : `${n} pages`} will show ${w} × ${h} mm of ${Math.round(toMm(first.width))} × ${Math.round(toMm(first.height))} mm.`;
      }}
    />
  );
}
