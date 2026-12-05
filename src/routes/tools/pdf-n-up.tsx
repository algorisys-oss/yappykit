import { createSignal } from 'solid-js';
import PdfStampTool, { Choice, type OpenDoc } from '../../components/PdfStampTool';
import { CheckField } from '../../components/DesignControls';
import { Preview } from '../previews/pdf-n-up';
import copy from '../../catalogue/pdf-n-up/copy';
import { PAPER_LABELS, nearestPaper, nUpGrid, nUpScale, outputPageCount, type PaperKey } from '@core/pdf/stamp/layout';

/**
 * N-up: Several PDF Pages per Sheet (English only; see src/catalogue). The
 * visitor picks how many pages go on a sheet and the paper; the grid and the
 * sheet's direction are worked out (nUpGrid) to print the pages as large as
 * they can be, and the summary says how large that is.
 */
const COUNTS = [
  { value: 2, label: '2 per sheet' },
  { value: 4, label: '4 per sheet' },
  { value: 6, label: '6 per sheet' },
  { value: 9, label: '9 per sheet' },
] as const;
const PAPERS: ReadonlyArray<{ value: PaperKey; label: string }> = [
  { value: 'a4', label: 'A4' },
  { value: 'letter', label: 'Letter' },
];

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

export default function Tool() {
  const [perSheet, setPerSheet] = createSignal<2 | 4 | 6 | 9>(2);
  const [paper, setPaper] = createSignal<PaperKey | null>(null);
  const [gap, setGap] = createSignal(true);
  const [border, setBorder] = createSignal(false);

  const target = (doc: OpenDoc): PaperKey => paper() ?? (nearestPaper(doc.pages[0]!) === 'letter' ? 'letter' : 'a4');

  return (
    <PdfStampTool
      tool="pdf-n-up"
      copy={copy}
      preview={Preview}
      suffix="n-up"
      unit="sheet"
      relayout
      controls={(doc) => (
        <>
          <Choice legend="Pages on each sheet" options={COUNTS} value={perSheet()} onChange={setPerSheet} />
          <Choice legend="Paper" options={PAPERS} value={target(doc)} onChange={setPaper} />
          <CheckField id="nup-gap" label="Leave space between the pages" checked={gap()} onChange={setGap} />
          <CheckField id="nup-border" label="Draw a thin border round each page" checked={border()} onChange={setBorder} />
        </>
      )}
      job={(doc) => ({ kind: 'n-up', perSheet: perSheet(), paper: target(doc), gap: gap(), border: border() })}
      summary={(doc) => {
        const grid = nUpGrid(perSheet(), doc.pages[0]!, target(doc));
        const sheets = outputPageCount(doc.pageCount, 'n-up', perSheet());
        const way = grid.sheet.width > grid.sheet.height ? 'landscape' : 'portrait';
        const first = doc.pages[0]!;
        const same = doc.pages.every((p) => Math.abs(p.width - first.width) < 1 && Math.abs(p.height - first.height) < 1);
        const pct = Math.round(nUpScale(perSheet(), first, target(doc), gap()) * 100);
        return `${plural(doc.pageCount, 'page')} on ${plural(sheets, 'sheet')} of ${PAPER_LABELS[target(doc)]} ${way}, ${grid.cols} across and ${grid.rows} down, ${same ? 'each page' : 'page 1'} at ${pct}%.`;
      }}
    />
  );
}
