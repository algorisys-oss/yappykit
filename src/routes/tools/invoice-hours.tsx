import ToolHero from '../../components/ToolHero';
import BusinessDocTool, { type DocKind } from '../../components/BusinessDocTool';
import { Preview } from '../previews/invoice-hours';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/invoice-hours/copy';

/**
 * The wording that makes the shared business-document form an invoice billed
 * by the hour: each line is a dated piece of work, its hours and the rate.
 * The sums are the invoice's own, since hours x rate is quantity x unit price.
 */
const KIND: DocKind = {
  id: 'invoice-hours',
  title: 'Invoice',
  numberLabel: 'Invoice number',
  numberDefault: 'INV-001',
  issueLabel: 'Invoice date',
  sellerLabel: 'From',
  buyerLabel: 'Bill to',
  buyerGroup: 'Client',
  dates: [{ key: 'due', label: 'Due date', days: 30 }],
  totalLabel: 'Amount due',
  payment: true,
  lines: {
    quantity: 'Hours',
    unitPrice: 'Hourly rate',
    date: 'Date',
    hint: 'Write hours as decimals: 1 hour 30 minutes is 1.5, and 45 minutes is 0.75. Rates are before tax. A blank discount or tax rate counts as 0.',
  },
  terms: 'Payment is due within 30 days of the invoice date.',
  notesPlaceholder: 'Hours from the timesheet for November 2026.',
};

/** Timesheet to Invoice (English only; see src/catalogue). */
export default function Tool() {
  useSeo('invoice-hours', copy);
  return (
    <main class="mx-auto max-w-5xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="invoice-hours" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <BusinessDocTool kind={KIND} />
      <ToolContent route="invoice-hours" copy={copy} />
    </main>
  );
}
