import ToolHero from '../../components/ToolHero';
import BusinessDocTool, { type DocKind } from '../../components/BusinessDocTool';
import { Preview } from '../previews/expense-report';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/expense-report/copy';

/**
 * The wording that makes the shared business-document form an expense report.
 * The visitor is the employee claiming money back and the second party is the
 * employer. Each line carries the date it was spent and a category, because
 * those are what an expense policy and a finance team sort by.
 */
const KIND: DocKind = {
  id: 'expense-report',
  title: 'Expense report',
  numberLabel: 'Report number',
  numberDefault: 'EXP-001',
  issueLabel: 'Submitted on',
  sellerLabel: 'Employee',
  buyerLabel: 'Submitted to',
  buyerGroup: 'Employer',
  sellerName: 'Your name',
  dates: [],
  extras: [
    { key: 'period', label: 'Period', placeholder: 'November 2026' },
    { key: 'approver', label: 'Approved by', placeholder: 'Your manager', hint: 'Who signs it off. Leave it blank if your employer approves after you submit.' },
  ],
  totalLabel: 'Total to reimburse',
  payment: true,
  lines: {
    unitPrice: 'Cost',
    date: 'Date',
    category: { label: 'Category', options: ['Travel', 'Mileage', 'Lodging', 'Meals', 'Supplies', 'Phone and internet', 'Other'] },
    hint: 'Enter each cost as the receipt shows it. For mileage, put the distance in Quantity and the rate in Cost. A blank discount or tax rate counts as 0.',
  },
  notesPlaceholder: 'Receipts attached for every line.',
  footNote: "Your employer's expense policy decides what it pays back and what proof it needs, so check it before you submit.",
};

/** Expense Report (English only; see src/catalogue). */
export default function Tool() {
  useSeo('expense-report', copy);
  return (
    <main class="mx-auto max-w-5xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="expense-report" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <BusinessDocTool kind={KIND} />
      <ToolContent route="expense-report" copy={copy} />
    </main>
  );
}
