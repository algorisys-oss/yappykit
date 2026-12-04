import ToolHero from '../../components/ToolHero';
import BusinessDocTool, { type DocKind } from '../../components/BusinessDocTool';
import { Preview } from '../previews/invoice-generator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/invoice-generator/copy';

/** The wording that makes the shared business-document form a invoice generator. */
const KIND: DocKind = {
  id: 'invoice',
  title: 'Invoice',
  numberLabel: 'Invoice number',
  numberDefault: 'INV-001',
  issueLabel: 'Invoice date',
  sellerLabel: 'From',
  buyerLabel: 'Bill to',
  dates: [{ key: 'due', label: 'Due date', days: 30 }],
  totalLabel: 'Amount due',
  payment: true,
  terms: 'Payment is due within 30 days of the invoice date.',
  notesPlaceholder: 'Thank you for your business.',
};

/** Invoice Generator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('invoice-generator', copy);
  return (
    <main class="mx-auto max-w-5xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="invoice-generator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <BusinessDocTool kind={KIND} />
      <ToolContent route="invoice-generator" copy={copy} />
    </main>
  );
}
