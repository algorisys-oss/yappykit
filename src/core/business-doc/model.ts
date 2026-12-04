/**
 * A business document: invoice, quote, receipt, credit note, and the kinds
 * still to come (purchase order, packing slip, expense report).
 *
 * The engine knows nothing about which kind it is drawing. A kind is wording:
 * its title, what the parties are called, which dated fields it carries ("Due",
 * "Valid until", "Paid on"), and what the bottom line is called ("Amount due",
 * "Total credit"). The page decides those and hands over a BusinessDoc whose
 * every label is already final, so adding a kind never touches this module.
 *
 *   readLines   typed rows -> DocLine[] (exact integers, see ./money)
 *   computeTotals (./totals) -> subtotal, a tax band per rate, total
 *   layoutDoc   (./layout)   -> positioned text and rules, page by page; pure
 *   buildDocPdf (./pdf)      -> PDF bytes with pdf-lib, run in ./pdf.worker
 *
 * Text the PDF's built-in fonts cannot draw is reported, never silently
 * mangled: docTexts + unprintable (./encode) let the form warn while the
 * visitor types, and the PDF result lists what it replaced.
 */
import { parseDate } from '@core/dates/calendar';
import { parseAmount, parsePercent, parseQuantity } from './money';
import type { LineItem, TaxRounding } from './totals';

export type Paper = 'a4' | 'letter';

export interface Labelled {
  label: string;
  value: string;
}

export interface Party {
  /** What this side is called on this kind: "From", "Bill to", "Received from". */
  label: string;
  name: string;
  /** Free text: address, tax number, email. Line breaks are kept. */
  details: string;
}

/** A line as printed. Expense and timesheet lines carry a date, expense lines a category. */
export interface DocLine extends LineItem {
  /** Already formatted, "3 Nov 2026". */
  date?: string;
  category?: string;
}

/**
 * Table headings a kind renames or adds. Quantity and unit price default to
 * "Qty" and "Unit price"; the date and category columns are drawn only when
 * they have a heading.
 */
export interface LineColumns {
  quantity?: string;
  unitPrice?: string;
  date?: string;
  category?: string;
}

export interface BusinessDoc {
  /** Printed large at the top: "Invoice", "Quote", "Credit note". */
  title: string;
  number: Labelled;
  /** Dates and other short facts shown under the number, already formatted. Empty values are skipped. */
  fields: Labelled[];
  /** A line printed under the title, e.g. a proforma's "This is not a tax invoice." */
  notice?: string;
  seller: Party;
  buyer: Party;
  /** ISO 4217 code, one of core/calc/money's CURRENCIES. */
  currency: string;
  items: DocLine[];
  columns?: LineColumns;
  taxRounding: TaxRounding;
  /** "Tax", "VAT", "GST", "Sales tax": the visitor's word for it. */
  taxLabel: string;
  /** The bottom line: "Amount due", "Total paid", "Total credit". */
  totalLabel: string;
  /** Notes, terms, payment details: printed in order under the totals. Empty values are skipped. */
  sections: Labelled[];
  paper: Paper;
  /** False draws description and quantity only, for documents without money (a packing slip). */
  showPrices?: boolean;
}

/** A line item as typed: every field is the raw text of its input. */
export interface LineInput {
  description: string;
  quantity: string;
  unitPrice: string;
  discount: string;
  taxRate: string;
  /** YYYY-MM-DD from a date input, or empty. */
  date?: string;
  category?: string;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * "5 Dec 2026". Day-month-name order reads the same in every English-speaking
 * country, where 05/12/2026 is the 5th of December to one reader and the 12th
 * of May to another.
 */
export function printDate(iso: string): string {
  if (iso.trim() === '') return '';
  const d = parseDate(iso, 'date');
  return `${d.day} ${MONTHS[d.month - 1]} ${d.year}`;
}

// The category is left out: a select always holds a value, so the spare row at
// the end of the form would otherwise never count as empty.
const blank = (row: LineInput) =>
  [row.description, row.quantity, row.unitPrice, row.discount, row.taxRate, row.date ?? ''].every((s) => s.trim() === '');

/**
 * The rows the visitor typed, as exact integers. A fully empty row is skipped,
 * so the blank row a form keeps at the end costs nothing. Errors name the row
 * by its 1-based position and its column by the kind's own name for it, the way
 * the form labels them.
 */
export function readLines(
  rows: readonly LineInput[],
  currency: string,
  names: { quantity?: string; unitPrice?: string } = {},
): DocLine[] {
  const quantityName = (names.quantity ?? 'Quantity').toLowerCase();
  const priceName = (names.unitPrice ?? 'Unit price').toLowerCase();
  const items: DocLine[] = [];
  rows.forEach((row, i) => {
    if (blank(row)) return;
    const n = `Item ${i + 1}`;
    const description = row.description.trim();
    if (description === '') throw new Error(`${n} needs a description.`);
    const line: DocLine = {
      description,
      quantity: row.quantity.trim() === '' ? 1000 : parseQuantity(row.quantity, `${n} ${quantityName}`),
      unitPrice: row.unitPrice.trim() === '' ? 0 : parseAmount(row.unitPrice, currency, `${n} ${priceName}`),
      discount: parsePercent(row.discount, `${n} discount`),
      taxRate: parsePercent(row.taxRate, `${n} tax rate`),
    };
    if (row.date?.trim()) {
      try {
        line.date = printDate(row.date.trim());
      } catch (err) {
        throw new Error(`${n} date: ${err instanceof Error ? err.message : 'not a date.'}`);
      }
    }
    if (row.category?.trim()) line.category = row.category.trim();
    items.push(line);
  });
  return items;
}

/** Every piece of visitor text the PDF will draw, for the unprintable-character warning. */
export function docTexts(doc: BusinessDoc): string[] {
  return [
    doc.title,
    doc.notice ?? '',
    doc.number.label,
    doc.number.value,
    ...doc.fields.flatMap((f) => [f.label, f.value]),
    doc.seller.label,
    doc.seller.name,
    doc.seller.details,
    doc.buyer.label,
    doc.buyer.name,
    doc.buyer.details,
    doc.taxLabel,
    doc.totalLabel,
    ...Object.values(doc.columns ?? {}).map((s) => s ?? ''),
    ...doc.items.flatMap((i) => [i.description, i.date ?? '', i.category ?? '']),
    ...doc.sections.flatMap((s) => [s.label, s.value]),
  ].filter((s) => s !== '');
}

/** "Invoice INV-2026-07.pdf": the characters file systems reject become dashes. */
export function docFileName(doc: BusinessDoc): string {
  const number = doc.number.value
    .trim()
    .replace(/[\\/:*?"<>|]+/g, '-')
    .replace(/\s+/g, ' ');
  return `${doc.title}${number ? ` ${number}` : ''}.pdf`;
}
