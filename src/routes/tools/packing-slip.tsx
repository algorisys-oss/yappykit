import ToolHero from '../../components/ToolHero';
import BusinessDocTool, { type DocKind } from '../../components/BusinessDocTool';
import { Preview } from '../previews/packing-slip';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/packing-slip/copy';

/**
 * The wording that makes the shared business-document form a packing slip.
 * It goes in the parcel, where anyone along the way can read it, so it carries
 * no prices: the form drops the money inputs and the page drops the totals.
 */
const KIND: DocKind = {
  id: 'packing-slip',
  title: 'Packing slip',
  numberLabel: 'Slip number',
  numberDefault: 'PS-001',
  issueLabel: 'Packed on',
  sellerLabel: 'From',
  buyerLabel: 'Ship to',
  buyerGroup: 'Recipient',
  dates: [{ key: 'shipped', label: 'Shipped on', days: 0 }],
  extras: [
    { key: 'order', label: 'Order number', placeholder: '#1042' },
    { key: 'packer', label: 'Packed by', placeholder: 'Sam' },
    { key: 'carrier', label: 'Carrier and tracking', placeholder: 'Royal Mail, AB123456789GB' },
  ],
  totalLabel: 'Total',
  showPrices: false,
  lines: { hint: 'List every item in the parcel. A blank quantity counts as 1.' },
  terms: 'Check the contents against this slip when the parcel arrives. Tell us within 7 days if anything is missing or damaged.',
  notesPlaceholder: 'Thank you for your order.',
  footNote: 'A packing slip lists what is in the parcel. It is not a bill, so send an invoice or receipt separately if the customer needs one.',
};

/** Packing Slip (English only; see src/catalogue). */
export default function Tool() {
  useSeo('packing-slip', copy);
  return (
    <main class="mx-auto max-w-5xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="packing-slip" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <BusinessDocTool kind={KIND} />
      <ToolContent route="packing-slip" copy={copy} />
    </main>
  );
}
