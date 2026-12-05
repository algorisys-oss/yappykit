import { createSignal, Show } from 'solid-js';
import PdfStampTool, { Choice, PositionPicker } from '../../components/PdfStampTool';
import { SelectField, TextField } from '../../components/DesignControls';
import { Preview } from '../previews/pdf-add-date';
import copy from '../../catalogue/pdf-add-date/copy';
import { DATE_FORMATS, POSITIONS, formatStampDate, type DateFormat } from '@core/pdf/stamp/labels';
import { civilFromLocal, formatDate, parseDate, type CivilDate } from '@core/dates/calendar';
import type { Position } from '@core/pdf/stamp/geometry';

/**
 * Add a Date to a PDF (English only; see src/catalogue). Today is read with
 * the local getters (civilFromLocal), never through toISOString, so a visitor
 * in UTC+5:30 stamping just after midnight gets their own date and not
 * yesterday's.
 */
const MAX_WORDS = 60;

export default function Tool() {
  const today = civilFromLocal(new Date());
  const [which, setWhich] = createSignal<'today' | 'chosen'>('today');
  const [chosen, setChosen] = createSignal(formatDate(today));
  const [format, setFormat] = createSignal<DateFormat>('day-month');
  const [words, setWords] = createSignal('');
  const [position, setPosition] = createSignal<Position>('top-right');
  const [firstOnly, setFirstOnly] = createSignal<'all' | 'first'>('all');

  const day = (): CivilDate | string => {
    if (which() === 'today') return today;
    try {
      return parseDate(chosen(), 'date');
    } catch (err) {
      return err instanceof Error ? err.message : 'Pick a date.';
    }
  };
  const stamp = () => {
    const d = day();
    if (typeof d === 'string') return d;
    const w = words().trim();
    return { text: `${w ? `${w} ` : ''}${formatStampDate(d, format())}` };
  };
  const problem = () => {
    if (words().length > MAX_WORDS) return `Keep the words before the date to ${MAX_WORDS} characters.`;
    const s = stamp();
    return typeof s === 'string' ? s : '';
  };
  const text = () => {
    const s = stamp();
    return typeof s === 'string' ? '' : s.text;
  };

  return (
    <PdfStampTool
      tool="pdf-add-date"
      copy={copy}
      preview={Preview}
      suffix="add-date"
      texts={() => [words()]}
      controls={() => (
        <>
          <Choice
            legend="Which date"
            options={[
              { value: 'today', label: 'Today' },
              { value: 'chosen', label: 'Another date' },
            ]}
            value={which()}
            onChange={setWhich}
          />
          <Show when={which() === 'chosen'}>
            <div>
              <label class="mb-1 block text-sm font-medium" for="date-chosen">
                Date
              </label>
              <input
                id="date-chosen"
                type="date"
                value={chosen()}
                onInput={(e) => setChosen(e.currentTarget.value)}
                class="box-border min-h-11 w-full rounded border border-border bg-bg px-3 text-sm text-fg"
              />
            </div>
          </Show>
          <SelectField id="date-format" label="Date format" value={format()} options={DATE_FORMATS} onChange={setFormat} />
          <TextField id="date-words" label="Words before the date (optional)" value={words()} onInput={setWords} placeholder="Received" />
          <PositionPicker value={position()} onChange={setPosition} />
          <Choice
            legend="Pages"
            options={[
              { value: 'all', label: 'Every page' },
              { value: 'first', label: 'First page only' },
            ]}
            value={firstOnly()}
            onChange={setFirstOnly}
          />
        </>
      )}
      job={() => problem() || { kind: 'add-date', text: text(), position: position(), firstOnly: firstOnly() === 'first' }}
      summary={() => {
        if (problem()) return null;
        const where = POSITIONS.find((p) => p.value === position())!.label.toLowerCase();
        return `Stamps "${text()}" at the ${where} of ${firstOnly() === 'first' ? 'the first page' : 'every page'}.`;
      }}
    />
  );
}
