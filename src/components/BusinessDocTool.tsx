import { createEffect, createMemo, createSignal, For, Index, Show, type JSX } from 'solid-js';
import { Button, SegmentedControl } from '../lib/zen';
import { CalcField } from './CalcTool';
import { CalcSelect, CurrencySelect } from './CalcExtras';
import DateField from './DateField';
import { download } from './DesignControls';
import { CURRENCIES, currencyForLocale } from '@core/calc/money';
import { civilFromLocal, dayNumber, formatDate, fromDayNumber } from '@core/dates/calendar';
import { unprintable } from '@core/business-doc/encode';
import { formatMinor, formatRate, printableMoney } from '@core/business-doc/money';
import {
  docFileName,
  docTexts,
  printDate,
  readLines,
  type BusinessDoc,
  type Labelled,
  type LineInput,
  type Paper,
} from '@core/business-doc/model';
import { computeTotals, type TaxRounding, type Totals } from '@core/business-doc/totals';
import { PROFILE_KEY, readProfile, writeProfile, type Profile } from '@core/business-doc/profile';
import type { DocPdf } from '@core/business-doc/pdf';
import { runOnce, workerOrNull } from '@core/workers/once';

/**
 * The body of every business-document tool: invoice, quote, proforma, receipt,
 * bill, credit note, and the ones still to come.
 *
 * A form on one side and a live preview of the page on the other. The page
 * that uses it passes a DocKind, which is wording only: what the document is
 * called, what its number and dates are called, any extra fields, and what the
 * bottom line says. The sums, the PDF and the storage rules are the same for
 * all of them and live in core/business-doc.
 *
 * Two ways out, on purpose:
 *   - Download PDF writes the file with pdf-lib in a worker. Its fonts are the
 *     PDF built-ins, so characters outside Western European Latin print as "?".
 *     The form says which ones while the visitor types, before they send it.
 *   - Print prints the preview through the browser, with the device's fonts, so
 *     a rupee sign or a Cyrillic name comes out right. "Save as PDF" in the
 *     print dialog then gives a file that keeps them.
 *
 * The sender's details are stored in localStorage only while the visitor keeps
 * the box ticked, and "Forget" removes them. Nothing is sent anywhere.
 *
 * Imports zen, so only tool routes may import it.
 */

export interface DocKind {
  /** Prefix for element ids, e.g. "invoice". */
  id: string;
  /** Printed as the document's heading and used in the file name. */
  title: string;
  numberLabel: string;
  numberDefault: string;
  /** The date the document is issued: "Invoice date", "Date". Defaults to today. */
  issueLabel: string;
  /** Printed above the sender's details: "From". */
  sellerLabel: string;
  /** Printed above the customer's details: "Bill to", "Received from". */
  buyerLabel: string;
  /** More dates, each defaulting to `days` after today, or blank without it. */
  dates: readonly { key: string; label: string; days?: number }[];
  /** Short text fields printed with the dates; with `options` they are a select. */
  extras?: readonly { key: string; label: string; placeholder?: string; options?: readonly string[]; hint?: string }[];
  /** The bottom line: "Amount due", "Total paid". */
  totalLabel: string;
  /** Printed under the heading, always: a proforma's "not a tax invoice". */
  notice?: string;
  /** Offer a Payment details box (bank, card link). A receipt has no use for one. */
  payment?: boolean;
  /** Starting text for Terms. Omit to leave the box empty. */
  terms?: string;
  notesPlaceholder?: string;
  /** False makes a document without money (a packing slip): no prices, tax or totals, on the form or the page. */
  showPrices?: boolean;
  /**
   * The item table's own words. `quantity` and `unitPrice` rename those inputs
   * and their printed columns ("Hours", "Hourly rate"). `date` and `category`
   * add a column of that name, with a date or a choice on every line. `hint`
   * replaces the note under the items.
   */
  lines?: {
    quantity?: string;
    unitPrice?: string;
    date?: string;
    category?: { label: string; options: readonly string[] };
    hint?: string;
  };
  /** What the form calls the second party: "Supplier" gives "Supplier name". Defaults to "Customer". */
  buyerGroup?: string;
  /** What the form calls your own name field. Defaults to "Your business name"; an expense report wants "Your name". */
  sellerName?: string;
  /** The caution beside the download buttons. Defaults to the invoice one. */
  footNote?: string;
}

/** A form with more lines than this belongs in accounting software; it also keeps the preview quick. */
const MAX_ITEMS = 200;
const MAX_LINE = 200;
const MAX_TEXT = 2000;

const ROUNDING = [
  { value: 'document', label: 'Once per tax rate, on the total' },
  { value: 'line', label: 'On each line, then added up' },
] as const;

const PAPERS = [
  { value: 'a4', label: 'A4' },
  { value: 'letter', label: 'US Letter' },
] as const;

/** Countries that print on US Letter; everyone else uses A4. */
const LETTER_REGIONS = new Set(['US', 'CA', 'MX', 'PH', 'CL', 'CO', 'VE', 'GT', 'CR', 'PR']);

function todayIso(): string {
  return formatDate(civilFromLocal(new Date()));
}

function daysFrom(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  return formatDate(fromDayNumber(dayNumber({ year: y!, month: m!, day: d! }) + days));
}

function loadProfile(): Profile | null {
  try {
    return readProfile(localStorage.getItem(PROFILE_KEY));
  } catch {
    return null;
  }
}

/** The currency's own sign ("₹"), for saying what the PDF writes instead. */
function symbolOf(code: string): string {
  const locale = CURRENCIES.find((c) => c.code === code)?.locale ?? 'en-US';
  return new Intl.NumberFormat(locale, { style: 'currency', currency: code }).formatToParts(0).find((p) => p.type === 'currency')?.value ?? code;
}

const kb = (n: number) => `${(n / 1024).toFixed(1)} KB`;

const BOX = 'box-border block w-full rounded border border-border bg-bg p-3 font-sans text-sm text-fg';

function TextArea(props: { id: string; label: string; value: string; onInput: (v: string) => void; rows?: number; placeholder?: string; hint?: string }) {
  return (
    <div>
      <label class="mb-1 block text-sm font-medium" for={props.id}>
        {props.label}
      </label>
      <textarea
        id={props.id}
        rows={props.rows ?? 3}
        maxLength={MAX_TEXT}
        value={props.value}
        placeholder={props.placeholder}
        onInput={(e) => props.onInput(e.currentTarget.value)}
        aria-describedby={props.hint ? `${props.id}-hint` : undefined}
        class={BOX}
      />
      <Show when={props.hint}>
        <p id={`${props.id}-hint`} class="mt-1 text-xs text-muted">
          {props.hint}
        </p>
      </Show>
    </div>
  );
}

function Group(props: { title: string; children: JSX.Element }) {
  return (
    <fieldset class="m-0 min-w-0 space-y-4 rounded border border-border bg-surface p-4">
      <legend class="px-1 text-sm font-bold">{props.title}</legend>
      {props.children}
    </fieldset>
  );
}

/** Prints only the preview, with the device's fonts and in dark ink whatever the theme. */
const PRINT_ROOT = 'bizdoc-print-root';
const printCss = (paper: Paper) => `
@media screen { #${PRINT_ROOT} { display: none; } }
@media print {
  @page { size: ${paper === 'letter' ? 'letter' : 'A4'}; margin: 16mm; }
  body > *:not(#${PRINT_ROOT}) { display: none !important; }
  #${PRINT_ROOT} { display: block; color-scheme: light; }
  #${PRINT_ROOT} .bizdoc-sheet { border: 0 !important; padding: 0 !important; background: Canvas !important; }
  #${PRINT_ROOT} .bizdoc-sheet * { color: CanvasText !important; border-color: GrayText !important; background: transparent !important; }
  #${PRINT_ROOT} .bizdoc-sheet .text-muted { color: GrayText !important; }
}`;

type Built = { doc: BusinessDoc; totals: Totals } | { error: string };

export default function BusinessDocTool(props: { kind: DocKind }) {
  const k = props.kind;
  const id = k.id;
  const stored = loadProfile();
  const lang = typeof navigator === 'undefined' ? '' : (navigator.language ?? '');
  const today = todayIso();
  const prices = k.showPrices !== false;
  const party = k.buyerGroup ?? 'Customer';
  const cols = k.lines ?? {};
  const quantityLabel = cols.quantity ?? 'Quantity';
  const priceLabel = cols.unitPrice ?? 'Unit price';
  const emptyRow = (): LineInput => ({
    description: '',
    quantity: '',
    unitPrice: '',
    discount: '',
    taxRate: '',
    date: '',
    category: cols.category?.options[0] ?? '',
  });

  const [remember, setRemember] = createSignal(stored !== null);
  const [storeNote, setStoreNote] = createSignal('');
  const [currency, setCurrency] = createSignal(stored?.currency ?? currencyForLocale(lang));
  const [paper, setPaper] = createSignal<Paper>(
    stored?.paper ?? (LETTER_REGIONS.has(lang.split(/[-_]/)[1]?.toUpperCase() ?? '') ? 'letter' : 'a4'),
  );
  const [taxLabel, setTaxLabel] = createSignal(stored?.taxLabel ?? 'Tax');
  const [rounding, setRounding] = createSignal<TaxRounding>(stored?.taxRounding ?? 'document');
  const [sellerName, setSellerName] = createSignal(stored?.name ?? '');
  const [sellerDetails, setSellerDetails] = createSignal(stored?.details ?? '');
  const [payment, setPayment] = createSignal(stored?.payment ?? '');
  const [terms, setTerms] = createSignal(stored?.terms ?? k.terms ?? '');

  const [number, setNumber] = createSignal(k.numberDefault);
  const [issued, setIssued] = createSignal(today);
  const [dates, setDates] = createSignal<Record<string, string>>(
    Object.fromEntries(k.dates.map((d) => [d.key, d.days === undefined ? '' : daysFrom(today, d.days)])),
  );
  const [extras, setExtras] = createSignal<Record<string, string>>(
    Object.fromEntries((k.extras ?? []).map((e) => [e.key, e.options?.[0] ?? ''])),
  );
  const [buyerName, setBuyerName] = createSignal('');
  const [buyerDetails, setBuyerDetails] = createSignal('');
  const [rows, setRows] = createSignal<LineInput[]>([emptyRow()]);
  const [notes, setNotes] = createSignal('');

  const [busy, setBusy] = createSignal(false);
  const [status, setStatus] = createSignal('');
  const [saveError, setSaveError] = createSignal('');

  // Remember only the sender's side, and only while the box is ticked.
  createEffect(() => {
    const p: Profile = {
      name: sellerName(),
      details: sellerDetails(),
      currency: currency(),
      taxLabel: taxLabel(),
      taxRounding: rounding(),
      paper: paper(),
      payment: payment(),
      terms: terms(),
    };
    if (!remember()) return;
    try {
      localStorage.setItem(PROFILE_KEY, writeProfile(p));
    } catch {
      setStoreNote('This browser would not let the page store anything, so your details will not be remembered.');
    }
  });

  function forget() {
    try {
      localStorage.removeItem(PROFILE_KEY);
    } catch {
      // Nothing could be stored in the first place.
    }
    setRemember(false);
  }

  function toggleRemember(on: boolean) {
    setStoreNote('');
    if (on) setRemember(true);
    else forget();
  }

  const setRow = (i: number, patch: Partial<LineInput>) => setRows((all) => all.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const removeRow = (i: number) => setRows((all) => (all.length === 1 ? [emptyRow()] : all.filter((_, j) => j !== i)));

  const built = createMemo((): Built => {
    try {
      const items = readLines(rows(), currency(), { quantity: quantityLabel, unitPrice: priceLabel });
      const fields: Labelled[] = [
        { label: k.issueLabel, value: printDate(issued()) },
        ...k.dates.map((d) => ({ label: d.label, value: printDate(dates()[d.key] ?? '') })),
        ...(k.extras ?? []).map((e) => ({ label: e.label, value: (extras()[e.key] ?? '').trim() })),
      ];
      const sections: Labelled[] = [{ label: 'Notes', value: notes() }, { label: 'Terms', value: terms() }];
      if (k.payment) sections.push({ label: 'Payment details', value: payment() });
      const doc: BusinessDoc = {
        title: k.title,
        number: { label: k.numberLabel, value: number().trim() },
        fields,
        notice: k.notice,
        seller: { label: k.sellerLabel, name: sellerName(), details: sellerDetails() },
        buyer: { label: k.buyerLabel, name: buyerName(), details: buyerDetails() },
        currency: currency(),
        items,
        columns: { quantity: cols.quantity, unitPrice: cols.unitPrice, date: cols.date, category: cols.category?.label },
        taxRounding: rounding(),
        taxLabel: taxLabel().trim() || 'Tax',
        totalLabel: k.totalLabel,
        sections,
        paper: paper(),
        showPrices: prices,
      };
      return { doc, totals: computeTotals(items, rounding()) };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'Something in the form could not be read.' };
    }
  });
  const ok = () => {
    const b = built();
    return 'error' in b ? null : b;
  };

  const missing = createMemo(() => {
    const b = ok();
    return b ? unprintable(docTexts(b.doc)) : [];
  });
  const coded = () => prices && printableMoney(0, currency()).asCode;
  const money = (minor: number) => formatMinor(minor, currency());

  // Any edit makes the last "Saved" message describe a file that no longer matches.
  createEffect(() => {
    built();
    setStatus('');
    setSaveError('');
  });

  async function savePdf() {
    const b = ok();
    if (!b) return;
    setBusy(true);
    setSaveError('');
    try {
      const make = workerOrNull(() => new Worker(new URL('../core/business-doc/pdf.worker.ts', import.meta.url), { type: 'module' }));
      const out = await runOnce<BusinessDoc, DocPdf>(make, b.doc, {
        fallback: async (d) => (await import('@core/business-doc/pdf')).buildDocPdf(d),
      });
      const name = docFileName(b.doc);
      download(new Blob([out.bytes as BlobPart], { type: 'application/pdf' }), name);
      setStatus(`Saved ${name}: ${out.pages === 1 ? '1 page' : `${out.pages} pages`}, ${kb(out.bytes.byteLength)}.`);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'The PDF could not be made.');
    } finally {
      setBusy(false);
    }
  }

  function print() {
    const sheet = document.getElementById(`${id}-sheet`);
    if (!sheet) return;
    document.getElementById(PRINT_ROOT)?.remove();
    const root = document.createElement('div');
    root.id = PRINT_ROOT;
    const copy = sheet.cloneNode(true) as HTMLElement;
    copy.removeAttribute('id');
    root.append(copy);
    document.body.append(root);
    const done = () => {
      root.remove();
      window.removeEventListener('afterprint', done);
    };
    window.addEventListener('afterprint', done);
    window.print();
  }

  const anyDiscount = () => ok()?.doc.items.some((i) => i.discount > 0) ?? false;
  const anyTax = () => ok()?.doc.items.some((i) => i.taxRate > 0) ?? false;

  return (
    <div class="mt-8 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <style>{printCss(paper())}</style>
      <div class="min-w-0 space-y-6">
        <Group title={k.title}>
          <div class="grid gap-4 sm:grid-cols-2">
            <CalcField id={`${id}-number`} label={k.numberLabel} value={number()} onInput={setNumber} />
            <DateField id={`${id}-issued`} label={k.issueLabel} value={issued()} onInput={setIssued} />
            <For each={k.dates}>
              {(d) => (
                <DateField
                  id={`${id}-${d.key}`}
                  label={d.label}
                  value={dates()[d.key] ?? ''}
                  onInput={(v) => setDates((all) => ({ ...all, [d.key]: v }))}
                />
              )}
            </For>
            <For each={k.extras ?? []}>
              {(e) =>
                e.options ? (
                  <CalcSelect
                    id={`${id}-${e.key}`}
                    label={e.label}
                    value={extras()[e.key] ?? ''}
                    onChange={(v) => setExtras((all) => ({ ...all, [e.key]: v }))}
                    options={e.options.map((o) => ({ value: o, label: o }))}
                    hint={e.hint}
                  />
                ) : (
                  <CalcField
                    id={`${id}-${e.key}`}
                    label={e.label}
                    value={extras()[e.key] ?? ''}
                    onInput={(v) => setExtras((all) => ({ ...all, [e.key]: v.slice(0, MAX_LINE) }))}
                    placeholder={e.placeholder}
                    hint={e.hint}
                    mono={false}
                  />
                )
              }
            </For>
          </div>
        </Group>

        <Group title="Your details">
          <CalcField id={`${id}-seller-name`} label={k.sellerName ?? 'Your business name'} value={sellerName()} onInput={(v) => setSellerName(v.slice(0, MAX_LINE))} mono={false} />
          <TextArea
            id={`${id}-seller-details`}
            label="Your address and details"
            value={sellerDetails()}
            onInput={setSellerDetails}
            placeholder={'Street, town, postcode\nTax or company number\nEmail'}
          />
          <div class="space-y-2 border-t border-border pt-4">
            <label class="flex min-h-11 items-center gap-2 text-sm" for={`${id}-remember`}>
              <input
                id={`${id}-remember`}
                type="checkbox"
                checked={remember()}
                onChange={(e) => toggleRemember(e.currentTarget.checked)}
                class="h-4 w-4 accent-[var(--zen-color-primary)]"
              />
              Remember my details on this device
            </label>
            <p class="m-0 text-xs text-muted">
              Keeps your name, address, currency, tax name, terms and payment details in this browser's storage for next
              time. {party}s and items are never kept.
            </p>
            <Show when={remember()}>
              <Button variant="outline" color="neutral" size="sm" onClick={forget}>
                Forget my details
              </Button>
            </Show>
            <Show when={storeNote()}>
              <p class="m-0 text-xs text-muted" role="status">
                {storeNote()}
              </p>
            </Show>
          </div>
        </Group>

        <Group title={party}>
          <CalcField id={`${id}-buyer-name`} label={`${party} name`} value={buyerName()} onInput={(v) => setBuyerName(v.slice(0, MAX_LINE))} mono={false} />
          <TextArea
            id={`${id}-buyer-details`}
            label={`${party} address and details`}
            value={buyerDetails()}
            onInput={setBuyerDetails}
            placeholder={'Company, street, town\nTheir tax number, if they gave one'}
          />
        </Group>

        <Group title="Items">
          <Index each={rows()}>
            {(row, i) => (
              <div class="space-y-3 rounded border border-border bg-bg p-3">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-sm font-medium">Item {i + 1}</span>
                  <button
                    type="button"
                    onClick={() => removeRow(i)}
                    aria-label={`Remove item ${i + 1}`}
                    class="inline-flex min-h-11 items-center rounded border border-border bg-transparent px-3 text-sm text-fg transition hover:border-accent"
                  >
                    Remove
                  </button>
                </div>
                <div>
                  <label class="mb-1 block text-xs text-muted" for={`${id}-item-${i}-desc`}>
                    Description
                  </label>
                  <input
                    id={`${id}-item-${i}-desc`}
                    aria-label={`Item ${i + 1} description`}
                    type="text"
                    maxLength={MAX_LINE}
                    value={row().description}
                    onInput={(e) => setRow(i, { description: e.currentTarget.value })}
                    class="min-h-11 box-border w-full rounded border border-border bg-bg px-3 text-sm text-fg"
                  />
                </div>
                <Show when={cols.date || cols.category}>
                  <div class="grid grid-cols-2 gap-3">
                    <Show when={cols.date}>
                      {(label) => (
                        <div>
                          <label class="mb-1 block truncate text-xs text-muted" for={`${id}-item-${i}-date`}>
                            {label()}
                          </label>
                          <input
                            id={`${id}-item-${i}-date`}
                            aria-label={`Item ${i + 1} ${label().toLowerCase()}`}
                            type="date"
                            value={row().date ?? ''}
                            onInput={(e) => setRow(i, { date: e.currentTarget.value })}
                            class="min-h-11 box-border w-full rounded border border-border bg-bg px-3 font-mono text-sm text-fg"
                          />
                        </div>
                      )}
                    </Show>
                    <Show when={cols.category}>
                      {(c) => (
                        <div>
                          <label class="mb-1 block truncate text-xs text-muted" for={`${id}-item-${i}-category`}>
                            {c().label}
                          </label>
                          <select
                            id={`${id}-item-${i}-category`}
                            aria-label={`Item ${i + 1} ${c().label.toLowerCase()}`}
                            value={row().category ?? ''}
                            onChange={(e) => setRow(i, { category: e.currentTarget.value })}
                            class="min-h-11 box-border w-full rounded border border-border bg-bg px-3 text-sm text-fg"
                          >
                            <For each={c().options}>{(o) => <option value={o}>{o}</option>}</For>
                          </select>
                        </div>
                      )}
                    </Show>
                  </div>
                </Show>
                <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {(
                    [
                      ['quantity', quantityLabel, `Item ${i + 1} ${quantityLabel.toLowerCase()}`, '1'],
                      ['unitPrice', priceLabel, `Item ${i + 1} ${priceLabel.toLowerCase()}`, '0.00'],
                      ['discount', 'Discount %', `Item ${i + 1} discount (%)`, '0'],
                      ['taxRate', 'Tax %', `Item ${i + 1} tax rate (%)`, '0'],
                    ] as const
                  )
                    .filter(([key]) => prices || key === 'quantity')
                    .map(([key, short, full, ph]) => (
                    <div>
                      <label class="mb-1 block truncate text-xs text-muted" for={`${id}-item-${i}-${key}`}>
                        {key === 'taxRate' ? `${taxLabel().trim() || 'Tax'} %` : short}
                      </label>
                      <input
                        id={`${id}-item-${i}-${key}`}
                        aria-label={full}
                        type="text"
                        inputmode="decimal"
                        autocomplete="off"
                        maxLength={24}
                        placeholder={ph}
                        value={row()[key]}
                        onInput={(e) => setRow(i, { [key]: e.currentTarget.value })}
                        class="min-h-11 box-border w-full rounded border border-border bg-bg px-3 font-mono text-sm text-fg"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Index>
          <Button
            variant="outline"
            color="neutral"
            onClick={() => setRows((all) => [...all, emptyRow()])}
            disabled={rows().length >= MAX_ITEMS}
          >
            Add item
          </Button>
          <Show when={rows().length >= MAX_ITEMS}>
            <p class="m-0 text-xs text-muted">This form takes {MAX_ITEMS} items at most. Split a longer one into two documents.</p>
          </Show>
          <Show when={cols.hint ?? (prices ? 'Prices are before tax. A blank discount or tax rate counts as 0.' : '')}>
            {(hint) => <p class="m-0 text-xs text-muted">{hint()}</p>}
          </Show>
        </Group>

        <Show when={prices}>
          <Group title="Money and tax">
            <div class="grid gap-4 sm:grid-cols-2">
              <CurrencySelect id={`${id}-currency`} value={currency()} onChange={setCurrency} />
              <CalcField
                id={`${id}-tax-label`}
                label="Name of the tax"
                value={taxLabel()}
                onInput={(v) => setTaxLabel(v.slice(0, 24))}
                hint="VAT, GST, Sales tax: printed as you write it."
                mono={false}
              />
            </div>
            <CalcSelect
              id={`${id}-rounding`}
              label="Round the tax"
              value={rounding()}
              onChange={setRounding}
              options={ROUNDING}
              hint="The two can differ by a cent. Per rate on the total is the usual choice; use per line if your accounting software does."
            />
          </Group>
        </Show>

        <Group title="Notes and terms">
          <TextArea id={`${id}-notes`} label="Notes" value={notes()} onInput={setNotes} placeholder={k.notesPlaceholder} />
          <TextArea id={`${id}-terms`} label="Terms" value={terms()} onInput={setTerms} />
          <Show when={k.payment}>
            <TextArea
              id={`${id}-payment`}
              label="Payment details"
              value={payment()}
              onInput={setPayment}
              placeholder={'Bank name, account name and number\nor a payment link'}
            />
          </Show>
        </Group>
      </div>

      <div class="min-w-0 space-y-4 lg:sticky lg:top-4 lg:self-start">
        <div class="flex flex-wrap items-center gap-3">
          <SegmentedControl aria-label="Paper size" options={PAPERS} value={paper()} onChange={setPaper} />
          <Button onClick={() => void savePdf()} disabled={busy() || !ok()}>
            {busy() ? 'Making the PDF' : 'Download PDF'}
          </Button>
          <Button variant="outline" color="neutral" onClick={print} disabled={!ok()}>
            Print
          </Button>
        </div>
        <p class="m-0 text-xs text-muted">
          Made in this browser. Nothing you type is uploaded.{' '}
          {k.footNote ?? 'What an invoice must show differs by country, so check your local rules before you send it.'}
        </p>
        <Show when={typeof Worker === 'undefined'}>
          <p class="m-0 text-xs text-muted">This browser cannot run background work, so the page may pause while the PDF is made.</p>
        </Show>

        <Show when={'error' in built() && (built() as { error: string }).error}>
          {(msg) => (
            <p class="m-0 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
              {msg()}
            </p>
          )}
        </Show>
        <Show when={saveError()}>
          <p class="m-0 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
            {saveError()}
          </p>
        </Show>
        <Show when={status()}>
          <p class="m-0 rounded border border-border bg-surface p-3 text-sm text-fg" role="status">
            {status()}
          </p>
        </Show>
        <Show when={missing().length > 0}>
          <p class="m-0 rounded border border-border bg-surface p-3 text-sm text-fg">
            The PDF cannot print these characters, and would show ? in their place: {missing().slice(0, 16).join(' ')}
            {missing().length > 16 ? ' and more' : ''}. Its built-in fonts cover Western European letters only. Print uses
            your device's fonts and keeps them; choose Save as PDF in the print dialog for a file.
          </p>
        </Show>
        <Show when={coded()}>
          <p class="m-0 text-xs text-muted">
            The PDF writes {currency()} in place of {symbolOf(currency())}, because its built-in fonts have no such sign.
            Print keeps the symbol.
          </p>
        </Show>

        <Preview id={id} built={ok()} money={money} anyDiscount={anyDiscount()} anyTax={anyTax()} />
      </div>
    </div>
  );
}

/** The page as it will print: same content and order as core/business-doc/layout draws. */
function Preview(props: {
  id: string;
  built: { doc: BusinessDoc; totals: Totals } | null;
  money: (minor: number) => string;
  anyDiscount: boolean;
  anyTax: boolean;
}) {
  const qty = (t: number) => (t / 1000).toLocaleString('en-US', { maximumFractionDigits: 3 });
  const cell = 'px-2 py-1.5 text-right font-mono tabular-nums whitespace-nowrap';
  return (
    <article
      id={`${props.id}-sheet`}
      aria-label="Preview"
      class="bizdoc-sheet min-h-80 rounded border border-border bg-bg p-5 text-[13px] leading-snug text-fg"
    >
      <Show when={props.built} fallback={<p class="text-sm text-muted">Fix the field named above to see the preview.</p>}>
        {(b) => {
          const d = () => b().doc;
          const t = () => b().totals;
          const meta = () => [d().number, ...d().fields].filter((f) => f.value.trim() !== '');
          const parties = () => [d().seller, d().buyer].filter((p) => p.name.trim() || p.details.trim());
          const prices = () => d().showPrices !== false;
          return (
            <>
              <div class="flex flex-wrap items-start justify-between gap-4">
                <div class="min-w-0">
                  <p class="m-0 text-2xl font-bold">{d().title}</p>
                  <Show when={d().notice}>
                    <p class="m-0 mt-1 text-xs text-muted">{d().notice}</p>
                  </Show>
                </div>
                <dl class="m-0 grid grid-cols-[auto_auto] gap-x-4 gap-y-0.5 text-xs">
                  <For each={meta()}>
                    {(f) => (
                      <>
                        <dt class="text-muted">{f.label}</dt>
                        <dd class="m-0 text-right font-bold break-all">{f.value}</dd>
                      </>
                    )}
                  </For>
                </dl>
              </div>

              <Show when={parties().length}>
                <div class="mt-5 grid grid-cols-2 gap-4">
                  <For each={parties()}>
                    {(p) => (
                      <div class="min-w-0">
                        <p class="m-0 text-[11px] font-bold text-muted">{p.label}</p>
                        <p class="m-0 font-bold break-words">{p.name}</p>
                        <p class="m-0 whitespace-pre-line break-words text-xs">{p.details}</p>
                      </div>
                    )}
                  </For>
                </div>
              </Show>

              <div class="mt-5 overflow-x-auto">
                <table class="w-full border-collapse text-xs">
                  <thead>
                    <tr class="border-b border-fg text-muted">
                      <Show when={d().columns?.date}>
                        <th scope="col" class="px-2 py-1.5 text-left font-bold">{d().columns?.date}</th>
                      </Show>
                      <Show when={d().columns?.category}>
                        <th scope="col" class="px-2 py-1.5 text-left font-bold">{d().columns?.category}</th>
                      </Show>
                      <th scope="col" class="px-2 py-1.5 text-left font-bold">Description</th>
                      <th scope="col" class="px-2 py-1.5 text-right font-bold">{d().columns?.quantity ?? 'Qty'}</th>
                      <Show when={prices()}>
                        <th scope="col" class="px-2 py-1.5 text-right font-bold">{d().columns?.unitPrice ?? 'Unit price'}</th>
                        <Show when={props.anyDiscount}>
                          <th scope="col" class="px-2 py-1.5 text-right font-bold">Disc.</th>
                        </Show>
                        <Show when={props.anyTax}>
                          <th scope="col" class="px-2 py-1.5 text-right font-bold">{d().taxLabel}</th>
                        </Show>
                        <th scope="col" class="px-2 py-1.5 text-right font-bold">Amount</th>
                      </Show>
                    </tr>
                  </thead>
                  <tbody>
                    <For each={d().items} fallback={<tr><td colSpan={8} class="px-2 py-3 text-muted">Add an item to see it here.</td></tr>}>
                      {(item, i) => (
                        <tr class="border-b border-border align-top">
                          <Show when={d().columns?.date}>
                            <td class="px-2 py-1.5 whitespace-nowrap">{item.date}</td>
                          </Show>
                          <Show when={d().columns?.category}>
                            <td class="px-2 py-1.5 break-words">{item.category}</td>
                          </Show>
                          <td class="px-2 py-1.5 break-words">{item.description}</td>
                          <td class={cell}>{qty(item.quantity)}</td>
                          <Show when={prices()}>
                            <td class={cell}>{props.money(item.unitPrice)}</td>
                            <Show when={props.anyDiscount}>
                              <td class={cell}>{item.discount ? formatRate(item.discount) : ''}</td>
                            </Show>
                            <Show when={props.anyTax}>
                              <td class={cell}>{formatRate(item.taxRate)}</td>
                            </Show>
                            <td class={cell}>{props.money(t().lines[i()]?.net ?? 0)}</td>
                          </Show>
                        </tr>
                      )}
                    </For>
                  </tbody>
                </table>
              </div>

              <Show when={prices()}>
                <dl class="m-0 ml-auto mt-4 grid max-w-80 grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1 text-xs">
                  <Show when={t().discount > 0}>
                    <dt class="text-muted">Before discounts</dt>
                    <dd class="m-0 text-right font-mono tabular-nums">{props.money(t().gross)}</dd>
                    <dt class="text-muted">Discounts</dt>
                    <dd class="m-0 text-right font-mono tabular-nums">{props.money(-t().discount)}</dd>
                  </Show>
                  <dt class="text-muted">Subtotal</dt>
                  <dd class="m-0 text-right font-mono tabular-nums">{props.money(t().subtotal)}</dd>
                  <Show when={props.anyTax}>
                    <For each={t().taxes}>
                      {(band) => (
                        <>
                          <dt class="text-muted">
                            {d().taxLabel} {formatRate(band.rate)} on {props.money(band.net)}
                          </dt>
                          <dd class="m-0 text-right font-mono tabular-nums">{props.money(band.tax)}</dd>
                        </>
                      )}
                    </For>
                  </Show>
                  <dt class="mt-1 border-t border-fg pt-1.5 text-sm font-bold">{d().totalLabel}</dt>
                  <dd class="m-0 mt-1 border-t border-fg pt-1.5 text-right font-mono text-sm font-bold tabular-nums">
                    {props.money(t().total)}
                  </dd>
                </dl>
              </Show>

              <For each={d().sections.filter((s) => s.value.trim())}>
                {(s) => (
                  <div class="mt-4">
                    <p class="m-0 font-bold">{s.label}</p>
                    <p class="m-0 whitespace-pre-line break-words text-xs">{s.value.trim()}</p>
                  </div>
                )}
              </For>
            </>
          );
        }}
      </Show>
    </article>
  );
}
