import ToolHero from '../../components/ToolHero';
import BusinessDocTool, { type DocKind } from '../../components/BusinessDocTool';
import { Preview } from '../previews/purchase-order';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/purchase-order/copy';

/**
 * The wording that makes the shared business-document form a purchase order.
 * The roles are the other way round from an invoice: the visitor is the buyer,
 * so their own details print as "Buyer" and the second party is the supplier.
 */
const KIND: DocKind = {
  id: 'purchase-order',
  title: 'Purchase order',
  numberLabel: 'PO number',
  numberDefault: 'PO-001',
  issueLabel: 'Order date',
  sellerLabel: 'Buyer',
  buyerLabel: 'Supplier',
  buyerGroup: 'Supplier',
  dates: [{ key: 'delivery', label: 'Delivery by', days: 14 }],
  extras: [
    {
      key: 'deliver',
      label: 'Deliver to',
      placeholder: 'Unit 4, 12 Dock Road, Leeds LS9 0AB',
      hint: 'Where the goods should arrive. Leave it blank if that is your own address.',
    },
  ],
  totalLabel: 'Order total',
  terms: 'Please quote this PO number on your delivery note and invoice. Confirm the delivery date within 2 working days.',
  notesPlaceholder: 'Deliveries between 7am and 11am, rear entrance.',
  footNote: 'What a purchase order must say, and when it binds, depends on where you trade, so check before a large order.',
};

/** Purchase Order (English only; see src/catalogue). */
export default function Tool() {
  useSeo('purchase-order', copy);
  return (
    <main class="mx-auto max-w-5xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="purchase-order" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <BusinessDocTool kind={KIND} />
      <ToolContent route="purchase-order" copy={copy} />
    </main>
  );
}
