import { createSignal, For } from 'solid-js';
import PdfStampTool, { type OpenDoc } from '../../components/PdfStampTool';
import { SelectField, TextField } from '../../components/DesignControls';
import { Preview } from '../previews/pdf-header-footer';
import copy from '../../catalogue/pdf-header-footer/copy';
import { DATE_FORMATS, fillTokens, formatStampDate, type DateFormat } from '@core/pdf/stamp/labels';
import { civilFromLocal } from '@core/dates/calendar';

/**
 * Header and Footer for a PDF (English only; see src/catalogue). Six slots,
 * left, centre and right at the top and bottom, each a line of text with
 * {page}, {pages}, {date} and {title} filled in per page.
 *
 * The date is written here from the visitor's own clock (local getters, no
 * UTC shift) and sent to the worker as text, so every page shows the same day.
 */
const MAX_SLOT = 120;
const SIDES = ['left', 'centre', 'right'] as const;
type Slots = [string, string, string];

/** The document's own title, or its file name when it has none. */
const titleOf = (doc: OpenDoc) => doc.title || doc.name.replace(/\.pdf$/i, '');

export default function Tool() {
  const [header, setHeader] = createSignal<Slots>(['{title}', '', '{date}']);
  const [footer, setFooter] = createSignal<Slots>(['', 'Page {page} of {pages}', '']);
  const [dateFormat, setDateFormat] = createSignal<DateFormat>('day-month');

  const date = () => formatStampDate(civilFromLocal(new Date()), dateFormat());
  const set = (which: 'header' | 'footer', i: number, v: string) => {
    const [get, put] = which === 'header' ? [header, setHeader] : [footer, setFooter];
    const next = [...get()] as Slots;
    next[i] = v;
    put(next);
  };
  const problem = () =>
    [...header(), ...footer()].some((s) => s.length > MAX_SLOT) ? `Keep each slot to ${MAX_SLOT} characters, one line.` : '';
  const empty = () => [...header(), ...footer()].every((s) => s.trim() === '');

  const row = (which: 'header' | 'footer', slots: () => Slots) => (
    <fieldset class="m-0 min-w-0 border-0 p-0">
      <legend class="mb-2 p-0 text-sm font-medium">{which === 'header' ? 'Header, at the top' : 'Footer, at the bottom'}</legend>
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <For each={SIDES}>
          {(side, i) => (
            <TextField
              id={`hf-${which}-${side}`}
              label={`${which === 'header' ? 'Header' : 'Footer'} ${side}`}
              value={slots()[i()]!}
              onInput={(v) => set(which, i(), v)}
            />
          )}
        </For>
      </div>
    </fieldset>
  );

  return (
    <PdfStampTool
      tool="pdf-header-footer"
      copy={copy}
      preview={Preview}
      suffix="header-footer"
      texts={() => [...header(), ...footer(), date()]}
      controls={(doc) => (
        <>
          {row('header', header)}
          {row('footer', footer)}
          <p class="m-0 text-xs text-muted">
            Tokens: {'{page}'} is the page number, {'{pages}'} the page count, {'{date}'} today's date and {'{title}'} the
            document title ("{titleOf(doc)}").
          </p>
          <SelectField id="hf-date-format" label="Date format" value={dateFormat()} options={DATE_FORMATS} onChange={setDateFormat} />
        </>
      )}
      job={(doc) =>
        problem() ||
        (empty() ? 'Type something in at least one slot.' : { kind: 'header-footer', header: header(), footer: footer(), date: date(), title: titleOf(doc) })
      }
      summary={(doc) => {
        if (problem() || empty()) return null;
        const values = { page: 1, pages: doc.pageCount, date: date(), title: titleOf(doc) };
        const parts = [...header(), ...footer()].map((s) => fillTokens(s, values).trim()).filter(Boolean);
        return `Page 1 shows: ${parts.join(' | ')}`;
      }}
    />
  );
}
