import { createSignal } from 'solid-js';
import PdfStampTool, { PositionPicker } from '../../components/PdfStampTool';
import { NumberField, TextField } from '../../components/DesignControls';
import { Preview } from '../previews/pdf-bates';
import copy from '../../catalogue/pdf-bates/copy';
import { batesLabel } from '@core/pdf/stamp/labels';
import type { Position } from '@core/pdf/stamp/geometry';

/**
 * Bates Numbering (English only; see src/catalogue). Prefix, padded number,
 * suffix. The summary shows the first and last number, which is what goes in
 * a production log, and where the next set should start.
 */
const MAX_AFFIX = 40;

export default function Tool() {
  const [prefix, setPrefix] = createSignal('ABC');
  const [start, setStart] = createSignal(1);
  const [digits, setDigits] = createSignal(6);
  const [suffix, setSuffix] = createSignal('');
  const [position, setPosition] = createSignal<Position>('bottom-right');

  const problem = () => {
    if (!Number.isInteger(start()) || start() < 0 || start() > 999_999_999_999) return 'Start at a whole number of 0 or more.';
    if (!Number.isInteger(digits()) || digits() < 1 || digits() > 12) return 'Use from 1 to 12 digits.';
    if (prefix().length > MAX_AFFIX || suffix().length > MAX_AFFIX) return `Keep the prefix and suffix to ${MAX_AFFIX} characters each.`;
    return '';
  };
  const opts = () => ({ prefix: prefix(), digits: digits(), suffix: suffix() });

  return (
    <PdfStampTool
      tool="pdf-bates"
      copy={copy}
      preview={Preview}
      suffix="bates"
      texts={() => [prefix(), suffix()]}
      controls={() => (
        <>
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField id="bates-prefix" label="Prefix" value={prefix()} onInput={setPrefix} placeholder="ABC" mono />
            <TextField id="bates-suffix" label="Suffix" value={suffix()} onInput={setSuffix} placeholder="optional" mono />
            <NumberField id="bates-start" label="Start number" value={start()} min={0} step={1} onChange={setStart} hint="continue a set" />
            <NumberField id="bates-digits" label="Digits" value={digits()} min={1} step={1} onChange={setDigits} hint="zeros fill the rest" />
          </div>
          <PositionPicker value={position()} onChange={setPosition} />
        </>
      )}
      job={() => problem() || { kind: 'bates', ...opts(), start: start(), position: position() }}
      summary={(doc) => {
        if (problem()) return null;
        const first = batesLabel(opts(), start());
        const last = batesLabel(opts(), start() + doc.pageCount - 1);
        const next = batesLabel(opts(), start() + doc.pageCount);
        return doc.pageCount === 1
          ? `The page is numbered ${first}. The next document starts at ${next}.`
          : `Pages are numbered ${first} to ${last}. The next document starts at ${next}.`;
      }}
    />
  );
}
