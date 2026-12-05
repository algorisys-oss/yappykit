import { createSignal, For } from 'solid-js';
import PdfStampTool, { Choice, type OpenDoc } from '../../components/PdfStampTool';
import { Preview } from '../previews/pdf-booklet';
import copy from '../../catalogue/pdf-booklet/copy';
import { PAPER_LABELS, bookletOrder, nearestPaper, type PaperKey } from '@core/pdf/stamp/layout';

/**
 * PDF Booklet Maker (English only; see src/catalogue). The page order is the
 * whole tool: bookletOrder pads to a multiple of 4 and pairs the pages so the
 * printed, folded stack reads in order. The order is shown as well as made,
 * so the visitor can check it against their printer before using paper.
 */
const PAPER_CHOICES: ReadonlyArray<{ value: PaperKey; label: string }> = [
  { value: 'a4', label: 'A4' },
  { value: 'letter', label: 'Letter' },
];

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
const half = (p: number | null) => (p === null ? 'blank' : String(p));

export default function Tool() {
  const [paper, setPaper] = createSignal<PaperKey | null>(null);
  const target = (doc: OpenDoc): PaperKey => paper() ?? (nearestPaper(doc.pages[0]!) === 'letter' ? 'letter' : 'a4');

  /** Each sheet's two printed sides, as "8 | 1" pairs. */
  const order = (doc: OpenDoc) => {
    const sides = bookletOrder(doc.pageCount);
    const out: Array<{ sheet: number; front: string; back: string }> = [];
    for (let i = 0; i < sides.length; i += 2) {
      out.push({
        sheet: i / 2 + 1,
        front: sides[i]!.map(half).join(' | '),
        back: sides[i + 1]!.map(half).join(' | '),
      });
    }
    return out;
  };

  return (
    <PdfStampTool
      tool="pdf-booklet"
      copy={copy}
      preview={Preview}
      suffix="booklet"
      unit="side"
      relayout
      controls={(doc) => (
        <>
          <Choice legend="Paper you will print on" options={PAPER_CHOICES} value={target(doc)} onChange={setPaper} />
          <details class="rounded border border-border bg-surface p-3 text-sm">
            <summary class="cursor-pointer font-medium text-fg">Page order, sheet by sheet</summary>
            <ul class="mb-0 mt-2 list-none space-y-1 p-0 font-mono text-xs text-fg">
              <For each={order(doc)}>
                {(row) => (
                  <li>
                    Sheet {row.sheet}: front {row.front}, back {row.back}
                  </li>
                )}
              </For>
            </ul>
          </details>
        </>
      )}
      job={(doc) => ({ kind: 'booklet', paper: target(doc) })}
      summary={(doc) => {
        const padded = Math.ceil(doc.pageCount / 4) * 4;
        const blanks = padded - doc.pageCount;
        const p = target(doc);
        const folded = p === 'a4' ? 'A5' : '5.5 × 8.5 in';
        const pad = blanks === 0 ? '' : ` ${plural(blanks, 'blank page')} added at the back to make a multiple of 4.`;
        return `${plural(doc.pageCount, 'page')} print on ${plural(padded / 4, 'sheet')} of ${PAPER_LABELS[p]}, both sides, and fold to ${folded}.${pad}`;
      }}
      note={
        <>
          <strong class="text-fg">How to print it.</strong> Print every page, double-sided, with "flip on short edge" (some
          printers call it "short-edge binding"), at actual size (100%). Keep the sheets in order, fold the stack in half
          and staple twice along the fold. Try it on the first sheet before printing the rest.
        </>
      }
    />
  );
}
