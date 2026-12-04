import ToolHero from '../../components/ToolHero';
import BusinessDocTool, { type DocKind } from '../../components/BusinessDocTool';
import { Preview } from '../previews/receipt-generator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/receipt-generator/copy';

/** The wording that makes the shared business-document form a receipt generator. */
const KIND: DocKind = {
  id: 'receipt',
  title: 'Receipt',
  numberLabel: 'Receipt number',
  numberDefault: 'R-001',
  issueLabel: 'Receipt date',
  sellerLabel: 'Received by',
  buyerLabel: 'Received from',
  dates: [{ key: 'paid', label: 'Paid on', days: 0 }],
  extras: [
    { key: 'method', label: 'Payment method', options: ['Cash', 'Card', 'Bank transfer', 'Cheque', 'Mobile payment', 'Other'] },
    { key: 'invoice', label: 'For invoice', placeholder: 'INV-001 (optional)' },
  ],
  totalLabel: 'Total paid',
  notesPlaceholder: 'Thank you for your payment.',
};

/** Receipt Generator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('receipt-generator', copy);
  return (
    <main class="mx-auto max-w-5xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="receipt-generator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <BusinessDocTool kind={KIND} />
      <ToolContent route="receipt-generator" copy={copy} />
    </main>
  );
}
