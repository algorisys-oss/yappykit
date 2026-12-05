import { createSignal } from 'solid-js';
import PdfStampTool, { Choice, type OpenDoc } from '../../components/PdfStampTool';
import { Preview } from '../previews/pdf-resize';
import copy from '../../catalogue/pdf-resize/copy';
import { PAPER_LABELS, nearestPaper, resizePlan, scaleRange, type PaperKey } from '@core/pdf/stamp/layout';

/**
 * Resize PDF Pages (English only; see src/catalogue). The visitor names the
 * paper; each page is scaled to fit it, centred, and the summary says by how
 * much, because "fit to A4" can mean 97% or 70% and that is the number that
 * decides whether small print is still readable.
 */
const PAPERS: ReadonlyArray<{ value: PaperKey; label: string }> = [
  { value: 'a4', label: 'A4' },
  { value: 'letter', label: 'Letter' },
  { value: 'a5', label: 'A5' },
  { value: 'legal', label: 'Legal' },
];

const SIZES: Record<PaperKey, string> = {
  a4: '210 × 297 mm',
  letter: '8.5 × 11 in',
  a5: '148 × 210 mm',
  legal: '8.5 × 14 in',
};

export default function Tool() {
  const [paper, setPaper] = createSignal<PaperKey | null>(null);

  /** Until chosen, the paper the document is NOT on: A4 for a Letter file, Letter otherwise. */
  const target = (doc: OpenDoc): PaperKey => paper() ?? (nearestPaper(doc.pages[0]!) === 'a4' ? 'letter' : 'a4');

  return (
    <PdfStampTool
      tool="pdf-resize"
      copy={copy}
      preview={Preview}
      suffix="resize"
      relayout
      controls={(doc) => (
        <Choice
          legend="New page size"
          options={PAPERS}
          value={target(doc)}
          onChange={setPaper}
          hint={`${PAPER_LABELS[target(doc)]} is ${SIZES[target(doc)]}. Landscape pages stay landscape.`}
        />
      )}
      job={(doc) => ({ kind: 'resize', paper: target(doc) })}
      summary={(doc) => {
        const p = target(doc);
        const { min, max } = scaleRange(doc.pages.map((page) => resizePlan(page, p).scale));
        const from = nearestPaper(doc.pages[0]!);
        const was = from ? `${PAPER_LABELS[from]} ` : '';
        const scale = min === max ? `${min}%` : `between ${min}% and ${max}%`;
        return `The ${was}content is scaled to ${scale} to fit ${PAPER_LABELS[p]}, centred on the page.`;
      }}
    />
  );
}
