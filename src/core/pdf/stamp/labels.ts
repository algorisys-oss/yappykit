/**
 * The words the stamping tools print: page numbers, Bates numbers, header and
 * footer tokens, dates. Pure, so the page can show exactly what will be
 * printed before the PDF is touched.
 */
import type { CivilDate } from '../../dates/calendar';
import type { Position } from './geometry';

export const POSITIONS: ReadonlyArray<{ value: Position; label: string }> = [
  { value: 'top-left', label: 'Top left' },
  { value: 'top-center', label: 'Top centre' },
  { value: 'top-right', label: 'Top right' },
  { value: 'bottom-left', label: 'Bottom left' },
  { value: 'bottom-center', label: 'Bottom centre' },
  { value: 'bottom-right', label: 'Bottom right' },
];

export type NumberFormat = 'plain' | 'page-of' | 'slash' | 'dashes';

export const NUMBER_FORMATS: ReadonlyArray<{ value: NumberFormat; label: string }> = [
  { value: 'plain', label: '1' },
  { value: 'page-of', label: 'Page 1 of 4' },
  { value: 'slash', label: '1 / 4' },
  { value: 'dashes', label: '- 1 -' },
];

export function numberLabel(format: NumberFormat, n: number, total: number): string {
  switch (format) {
    case 'plain':
      return String(n);
    case 'page-of':
      return `Page ${n} of ${total}`;
    case 'slash':
      return `${n} / ${total}`;
    case 'dashes':
      return `- ${n} -`;
  }
}

export interface NumberingOptions {
  start: number;
  /** Leave page 1 unnumbered, as a cover, and start the count on page 2. */
  skipFirst: boolean;
}

/**
 * The number each page gets (null for none) and the "of N" total. The total
 * is the last number printed, so a report numbered from 5 reads "5 of 8" and
 * a skipped cover is not counted.
 */
export function numbering(pageCount: number, o: NumberingOptions): { numbers: (number | null)[]; total: number } {
  const numbers: (number | null)[] = [];
  let next = o.start;
  for (let i = 0; i < pageCount; i++) {
    if (i === 0 && o.skipFirst) numbers.push(null);
    else numbers.push(next++);
  }
  return { numbers, total: next - 1 < o.start ? 0 : next - 1 };
}

export interface BatesOptions {
  prefix: string;
  digits: number;
  suffix: string;
}

/**
 * A Bates number. A number longer than its padding is printed whole: cutting
 * digits off would give two pages the same number, which is the one thing
 * Bates numbering exists to prevent.
 */
export function batesLabel(o: BatesOptions, n: number): string {
  return `${o.prefix}${String(n).padStart(o.digits, '0')}${o.suffix}`;
}

export function batesLabels(pageCount: number, o: BatesOptions & { start: number }): string[] {
  return Array.from({ length: pageCount }, (_, i) => batesLabel(o, o.start + i));
}

export interface TokenValues {
  page: number;
  pages: number;
  date: string;
  title: string;
}

/** {page}, {pages}, {date} and {title}, in any case. Anything else is left as typed. */
export function fillTokens(template: string, v: TokenValues): string {
  return template.replace(/\{\s*(\w+)\s*\}/g, (whole, name: string) => {
    switch (name.toLowerCase()) {
      case 'page':
        return String(v.page);
      case 'pages':
        return String(v.pages);
      case 'date':
        return v.date;
      case 'title':
        return v.title;
      default:
        return whole;
    }
  });
}

export type DateFormat = 'iso' | 'day-month' | 'month-day' | 'dmy' | 'mdy' | 'dmy-dots';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const two = (n: number) => String(n).padStart(2, '0');

/** Written from the three numbers, never through a Date, so no time zone can move the day. */
export function formatStampDate(d: CivilDate, format: DateFormat): string {
  const month = MONTHS[d.month - 1]!;
  switch (format) {
    case 'iso':
      return `${String(d.year).padStart(4, '0')}-${two(d.month)}-${two(d.day)}`;
    case 'day-month':
      return `${d.day} ${month} ${d.year}`;
    case 'month-day':
      return `${month} ${d.day}, ${d.year}`;
    case 'dmy':
      return `${two(d.day)}/${two(d.month)}/${d.year}`;
    case 'mdy':
      return `${two(d.month)}/${two(d.day)}/${d.year}`;
    case 'dmy-dots':
      return `${two(d.day)}.${two(d.month)}.${d.year}`;
  }
}

export const DATE_FORMATS: ReadonlyArray<{ value: DateFormat; label: string }> = [
  { value: 'day-month', label: '5 December 2026' },
  { value: 'month-day', label: 'December 5, 2026' },
  { value: 'iso', label: '2026-12-05 (ISO)' },
  { value: 'dmy', label: '05/12/2026 (day first)' },
  { value: 'mdy', label: '12/05/2026 (month first)' },
  { value: 'dmy-dots', label: '05.12.2026' },
];
