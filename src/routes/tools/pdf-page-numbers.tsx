import { createSignal } from 'solid-js';
import PdfStampTool, { Choice, PositionPicker } from '../../components/PdfStampTool';
import { NumberField, CheckField } from '../../components/DesignControls';
import { Preview } from '../previews/pdf-page-numbers';
import copy from '../../catalogue/pdf-page-numbers/copy';
import { NUMBER_FORMATS, numbering, numberLabel, type NumberFormat } from '@core/pdf/stamp/labels';
import type { Position } from '@core/pdf/stamp/geometry';

/**
 * Add Page Numbers to a PDF (English only; see src/catalogue). The visitor
 * picks how a number reads and where it sits; the summary names the first and
 * last label so the "of N" total can be checked before downloading.
 */
export default function Tool() {
  const [format, setFormat] = createSignal<NumberFormat>('page-of');
  const [position, setPosition] = createSignal<Position>('bottom-center');
  const [start, setStart] = createSignal(1);
  const [skipFirst, setSkipFirst] = createSignal(false);

  const startError = () =>
    Number.isInteger(start()) && start() >= 0 && start() <= 1_000_000 ? '' : 'Start at a whole number from 0 to 1,000,000.';

  return (
    <PdfStampTool
      tool="pdf-page-numbers"
      copy={copy}
      preview={Preview}
      suffix="page-numbers"
      controls={() => (
        <>
          <Choice legend="Number format" options={NUMBER_FORMATS} value={format()} onChange={setFormat} />
          <PositionPicker value={position()} onChange={setPosition} />
          <NumberField id="numbers-start" label="Start at" value={start()} min={0} step={1} onChange={setStart} />
          <CheckField id="numbers-skip" label="Leave the first page unnumbered (a cover)" checked={skipFirst()} onChange={setSkipFirst} />
        </>
      )}
      job={() => startError() || { kind: 'page-numbers', format: format(), position: position(), start: start(), skipFirst: skipFirst() }}
      summary={(doc) => {
        if (startError()) return null;
        const { numbers, total } = numbering(doc.pageCount, { start: start(), skipFirst: skipFirst() });
        const printed = numbers.filter((n): n is number => n !== null);
        if (printed.length === 0) return 'The only page is the cover, so nothing is numbered.';
        const first = numberLabel(format(), printed[0]!, total);
        const last = numberLabel(format(), printed[printed.length - 1]!, total);
        const lead = skipFirst() ? 'The cover stays blank. Page 2 reads' : 'Page 1 reads';
        return printed.length === 1 ? `${lead} "${first}".` : `${lead} "${first}" and the last page "${last}".`;
      }}
    />
  );
}
