/**
 * Where everything on a business document goes, page by page.
 *
 * Pure: it takes the document and a way to measure text, and returns plain
 * draw operations (text at x/y, horizontal rules). ./pdf turns those into
 * pdf-lib calls; the tests use a fake measure and check positions without
 * opening a PDF. Coordinates are PDF points with y growing UP the page.
 *
 * The layout is fixed on purpose. Nobody making an invoice wants to choose a
 * leading or a column width: what they want is a page that looks like an
 * invoice and prints cleanly on A4 or US Letter. So the number columns size
 * themselves to their widest value, the description column takes the rest,
 * a long table continues on a new page under a repeated header, and the
 * totals block is never split across pages.
 *
 * Every string passes through ./encode on its way in, so what the built-in
 * fonts cannot draw becomes "?" and is listed in `missing` for the page to name.
 */
import { A4, LETTER } from '@core/pdf/from-images';
import { printable } from './encode';
import { formatRate, printableMoney } from './money';
import type { BusinessDoc } from './model';
import { computeTotals } from './totals';

/** Width of `text` in points at `size`, in the bold or regular face. */
export type Measure = (text: string, size: number, bold: boolean) => number;

export type Tone = 'ink' | 'soft';

export interface TextOp {
  t: 'text';
  text: string;
  x: number;
  /** Baseline. */
  y: number;
  size: number;
  bold?: boolean;
  tone: Tone;
}

export interface RuleOp {
  t: 'rule';
  x1: number;
  x2: number;
  y: number;
  weight: number;
  tone: Tone;
}

export type Op = TextOp | RuleOp;

export interface DocLayout {
  pages: Op[][];
  width: number;
  height: number;
  margin: number;
  /** Characters the fonts could not draw, in first-seen order; each was printed as "?". */
  missing: string[];
  /** True when the currency symbol could not be drawn and the ISO code was printed instead. */
  currencyAsCode: boolean;
}

const MARGIN = 48;
const TITLE = 22;
const BODY = 9.5;
const SMALL = 8;
const LEAD = 1.4;
const GAP = 12;

/** Lines that fit `maxWidth`, breaking at spaces, keeping the text's own line breaks. */
export function wrapText(text: string, maxWidth: number, size: number, bold: boolean, measure: Measure): string[] {
  const out: string[] = [];
  for (const para of text.split('\n')) {
    let line = '';
    for (const word of para.split(/ +/)) {
      const tryLine = line === '' ? word : `${line} ${word}`;
      if (measure(tryLine, size, bold) <= maxWidth) {
        line = tryLine;
        continue;
      }
      if (line !== '') out.push(line);
      // A word wider than the column (a long URL, an IBAN) is cut where it must be.
      let rest = word;
      while (measure(rest, size, bold) > maxWidth && rest.length > 1) {
        let n = rest.length - 1;
        while (n > 1 && measure(rest.slice(0, n), size, bold) > maxWidth) n--;
        out.push(rest.slice(0, n));
        rest = rest.slice(n);
      }
      line = rest;
    }
    out.push(line);
  }
  return out;
}

const qty = (thousandths: number) => (thousandths / 1000).toLocaleString('en-US', { maximumFractionDigits: 3 });

class Writer {
  pages: Op[][] = [];
  y = 0;
  missing: string[] = [];
  currencyAsCode = false;

  constructor(
    readonly width: number,
    readonly height: number,
    readonly measure: Measure,
  ) {
    this.newPage();
  }

  get page(): Op[] {
    return this.pages[this.pages.length - 1]!;
  }

  newPage(): void {
    this.pages.push([]);
    this.y = this.height - MARGIN;
  }

  /** Room left above the bottom margin. */
  get room(): number {
    return this.y - MARGIN;
  }

  enc(s: string): string {
    const p = printable(s);
    for (const ch of p.missing) if (!this.missing.includes(ch)) this.missing.push(ch);
    return p.text;
  }

  money(minor: number, code: string): string {
    const m = printableMoney(minor, code);
    if (m.asCode) this.currencyAsCode = true;
    return m.text;
  }

  width_(s: string, size: number, bold = false): number {
    return this.measure(s, size, bold);
  }

  /** Draws already-encoded text. */
  text(text: string, x: number, y: number, size: number, opts: { bold?: boolean; tone?: Tone } = {}): void {
    this.page.push({ t: 'text', text, x, y, size, bold: opts.bold, tone: opts.tone ?? 'ink' });
  }

  right(text: string, rightX: number, y: number, size: number, opts: { bold?: boolean; tone?: Tone } = {}): void {
    this.text(text, rightX - this.width_(text, size, opts.bold), y, size, opts);
  }

  rule(x1: number, x2: number, y: number, weight: number, tone: Tone): void {
    this.page.push({ t: 'rule', x1, x2, y, weight, tone });
  }
}

interface Column {
  head: string;
  /** Cell text per item, already encoded. */
  cells: string[];
  width: number;
}

export function layoutDoc(doc: BusinessDoc, measure: Measure): DocLayout {
  const paper = doc.paper === 'letter' ? LETTER : A4;
  const w = new Writer(paper.short, paper.long, measure);
  const left = MARGIN;
  const right = paper.short - MARGIN;
  const content = right - left;
  const prices = doc.showPrices !== false;
  const line = (size: number) => size * LEAD;

  /* ------------------------------------------------------------ header */
  const metaW = Math.min(220, content * 0.42);
  const leftW = content - metaW - GAP * 2;
  let ly = w.y - TITLE * 0.8;
  for (const l of wrapText(w.enc(doc.title), leftW, TITLE, true, measure)) {
    w.text(l, left, ly, TITLE, { bold: true });
    ly -= line(TITLE);
  }
  if (doc.notice?.trim()) {
    for (const l of wrapText(w.enc(doc.notice.trim()), leftW, BODY, false, measure)) {
      w.text(l, left, ly, BODY, { tone: 'soft' });
      ly -= line(BODY);
    }
  }

  let ry = w.y - BODY;
  const metaX = right - metaW;
  for (const f of [doc.number, ...doc.fields]) {
    if (f.value.trim() === '') continue;
    const label = w.enc(f.label);
    const value = w.enc(f.value.trim());
    w.text(label, metaX, ry, BODY, { tone: 'soft' });
    const room = metaW - w.width_(label, BODY) - GAP;
    const lines = wrapText(value, w.width_(value, BODY, true) <= room ? room : metaW, BODY, true, measure);
    if (w.width_(value, BODY, true) > room) ry -= line(BODY);
    for (const l of lines) {
      w.right(l, right, ry, BODY, { bold: true });
      ry -= line(BODY);
    }
  }
  w.y = Math.min(ly, ry) - GAP * 1.5;

  /* ----------------------------------------------------------- parties */
  const parties = [doc.seller, doc.buyer].filter((p) => p.name.trim() !== '' || p.details.trim() !== '');
  if (parties.length) {
    const colW = (content - GAP * 2) / 2;
    let lowest = w.y;
    parties.forEach((p, i) => {
      const x = left + i * (colW + GAP * 2);
      let y = w.y - SMALL;
      w.text(w.enc(p.label), x, y, SMALL, { bold: true, tone: 'soft' });
      y -= line(SMALL) + 2;
      for (const l of wrapText(w.enc(p.name.trim()), colW, BODY + 1, true, measure)) {
        if (l === '') continue;
        w.text(l, x, y, BODY + 1, { bold: true });
        y -= line(BODY + 1);
      }
      if (p.details.trim()) {
        for (const l of wrapText(w.enc(p.details.trim()), colW, BODY, false, measure)) {
          w.text(l, x, y, BODY);
          y -= line(BODY);
        }
      }
      lowest = Math.min(lowest, y);
    });
    w.y = lowest - GAP;
  }

  /* ------------------------------------------------------------- table */
  const totals = computeTotals(doc.items, doc.taxRounding);
  const cur = doc.currency;
  const anyDiscount = doc.items.some((i) => i.discount > 0);
  const anyTax = doc.items.some((i) => i.taxRate > 0);
  const names = doc.columns ?? {};
  // Date and category are words, read left to right, so they sit left of the
  // description; the number columns stay right-aligned at the right edge.
  const lead: Column[] = [];
  if (names.date) lead.push({ head: w.enc(names.date), cells: doc.items.map((i) => w.enc(i.date ?? '')), width: 0 });
  if (names.category) lead.push({ head: w.enc(names.category), cells: doc.items.map((i) => w.enc(i.category ?? '')), width: 0 });
  const columns: Column[] = [{ head: w.enc(names.quantity ?? 'Qty'), cells: doc.items.map((i) => qty(i.quantity)), width: 0 }];
  if (prices) {
    columns.push({ head: w.enc(names.unitPrice ?? 'Unit price'), cells: doc.items.map((i) => w.money(i.unitPrice, cur)), width: 0 });
    if (anyDiscount) columns.push({ head: 'Disc.', cells: doc.items.map((i) => (i.discount ? formatRate(i.discount) : '')), width: 0 });
    if (anyTax) columns.push({ head: w.enc(doc.taxLabel), cells: doc.items.map((i) => formatRate(i.taxRate)), width: 0 });
    columns.push({ head: 'Amount', cells: totals.lines.map((l) => w.money(l.net, cur)), width: 0 });
  }
  for (const c of [...lead, ...columns]) {
    c.width = Math.max(w.width_(c.head, SMALL, true), ...c.cells.map((s) => w.width_(s, BODY))) + GAP * 1.5;
  }
  const descX = left + lead.reduce((s, c) => s + c.width, 0);
  const descW = right - descX - columns.reduce((s, c) => s + c.width, 0);

  const tableHead = () => {
    const y = w.y - SMALL;
    let lx = left;
    for (const c of lead) {
      w.text(c.head, lx, y, SMALL, { bold: true, tone: 'soft' });
      lx += c.width;
    }
    w.text('Description', descX, y, SMALL, { bold: true, tone: 'soft' });
    let x = descX + descW;
    for (const c of columns) {
      x += c.width;
      w.right(w.enc(c.head), x, y, SMALL, { bold: true, tone: 'soft' });
    }
    w.y = y - 6;
    w.rule(left, right, w.y, 0.8, 'ink');
  };

  tableHead();
  const rowPad = 5;
  doc.items.forEach((item, r) => {
    const lines = wrapText(w.enc(item.description), descW - GAP, BODY, false, measure);
    const h = lines.length * line(BODY) + rowPad * 2;
    if (h > w.room) {
      w.newPage();
      tableHead();
    }
    let y = w.y - rowPad - BODY;
    let lx = left;
    for (const c of lead) {
      if (c.cells[r]) w.text(c.cells[r]!, lx, y, BODY);
      lx += c.width;
    }
    let x = descX + descW;
    for (const c of columns) {
      x += c.width;
      if (c.cells[r]) w.right(c.cells[r]!, x, y, BODY);
    }
    for (const l of lines) {
      w.text(l, descX, y, BODY);
      y -= line(BODY);
    }
    w.y -= h;
    w.rule(left, right, w.y, 0.4, 'soft');
  });

  /* ------------------------------------------------------------ totals */
  if (prices) {
    const rows: { label: string; value: string }[] = [];
    if (totals.discount > 0) {
      rows.push({ label: 'Before discounts', value: w.money(totals.gross, cur) });
      rows.push({ label: 'Discounts', value: w.money(-totals.discount, cur) });
    }
    rows.push({ label: 'Subtotal', value: w.money(totals.subtotal, cur) });
    if (anyTax) {
      for (const b of totals.taxes) {
        rows.push({
          label: `${w.enc(doc.taxLabel)} ${formatRate(b.rate)} on ${w.money(b.net, cur)}`,
          value: w.money(b.tax, cur),
        });
      }
    }
    const totalLabel = w.enc(doc.totalLabel);
    const totalValue = w.money(totals.total, cur);
    const blockW = Math.min(content, Math.max(240, ...rows.map((r) => w.width_(r.label, BODY) + w.width_(r.value, BODY) + GAP * 2)));
    const need = GAP + rows.length * line(BODY) + 10 + line(TITLE / 2);
    if (need > w.room) w.newPage();
    const bx = right - blockW;
    let y = w.y - GAP - BODY;
    for (const r of rows) {
      w.text(r.label, bx, y, BODY, { tone: 'soft' });
      w.right(r.value, right, y, BODY);
      y -= line(BODY);
    }
    y += line(BODY) - BODY - 6;
    w.rule(bx, right, y, 0.8, 'ink');
    y -= TITLE / 2 + 6;
    w.text(totalLabel, bx, y, TITLE / 2, { bold: true });
    w.right(totalValue, right, y, TITLE / 2, { bold: true });
    w.y = y - GAP;
  }

  /* ---------------------------------------------------------- sections */
  for (const s of doc.sections) {
    if (s.value.trim() === '') continue;
    if (line(BODY) * 3 + GAP > w.room) w.newPage();
    w.y -= GAP;
    w.text(w.enc(s.label), left, w.y - BODY, BODY, { bold: true });
    w.y -= line(BODY);
    for (const l of wrapText(w.enc(s.value.trim()), content, BODY, false, measure)) {
      if (line(BODY) > w.room) w.newPage();
      w.text(l, left, w.y - BODY, BODY);
      w.y -= line(BODY);
    }
  }

  /* ------------------------------------------------------------ footer */
  const n = w.pages.length;
  if (n > 1) {
    const name = [doc.title, doc.number.value.trim()].filter(Boolean).join(' ');
    w.pages.forEach((page, i) => {
      const label = `${w.enc(name)}, page ${i + 1} of ${n}`;
      page.push({ t: 'text', text: label, x: (paper.short - measure(label, SMALL, false)) / 2, y: MARGIN / 2, size: SMALL, tone: 'soft' });
    });
  }

  return {
    pages: w.pages,
    width: paper.short,
    height: paper.long,
    margin: MARGIN,
    missing: w.missing,
    currencyAsCode: w.currencyAsCode,
  };
}
