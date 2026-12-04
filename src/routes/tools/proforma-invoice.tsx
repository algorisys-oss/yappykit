import ToolHero from '../../components/ToolHero';
import BusinessDocTool, { type DocKind } from '../../components/BusinessDocTool';
import { Preview } from '../previews/proforma-invoice';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/proforma-invoice/copy';

/** The wording that makes the shared business-document form a proforma invoice. */
const KIND: DocKind = {
  id: 'proforma',
  title: 'Proforma invoice',
  numberLabel: 'Proforma number',
  numberDefault: 'PF-001',
  issueLabel: 'Date',
  sellerLabel: 'From',
  buyerLabel: 'Bill to',
  dates: [{ key: 'valid', label: 'Valid until', days: 30 }],
  totalLabel: 'Total',
  notice: 'This is a proforma invoice, not a tax invoice.',
  payment: true,
  terms: 'A final invoice will be issued when the goods are sent or the work is done.',
  notesPlaceholder: 'Delivery terms, country of origin, anything the buyer asked for.',
};

/** Proforma Invoice (English only; see src/catalogue). */
export default function Tool() {
  useSeo('proforma-invoice', copy);
  return (
    <main class="mx-auto max-w-5xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="proforma-invoice" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <BusinessDocTool kind={KIND} />
      <ToolContent route="proforma-invoice" copy={copy} />
    </main>
  );
}
