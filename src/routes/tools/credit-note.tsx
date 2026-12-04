import ToolHero from '../../components/ToolHero';
import BusinessDocTool, { type DocKind } from '../../components/BusinessDocTool';
import { Preview } from '../previews/credit-note';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/credit-note/copy';

/** The wording that makes the shared business-document form a credit note. */
const KIND: DocKind = {
  id: 'credit-note',
  title: 'Credit note',
  numberLabel: 'Credit note number',
  numberDefault: 'CN-001',
  issueLabel: 'Date',
  sellerLabel: 'From',
  buyerLabel: 'Credit to',
  dates: [],
  extras: [
    { key: 'invoice', label: 'Original invoice number', placeholder: 'INV-001', hint: 'The invoice this credit note corrects.' },
    { key: 'reason', label: 'Reason', placeholder: 'Goods returned' },
  ],
  totalLabel: 'Total credit',
  terms: 'This amount will be refunded or taken off your next invoice.',
  notesPlaceholder: 'Anything the customer should know about this credit.',
};

/** Credit Note (English only; see src/catalogue). */
export default function Tool() {
  useSeo('credit-note', copy);
  return (
    <main class="mx-auto max-w-5xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="credit-note" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <BusinessDocTool kind={KIND} />
      <ToolContent route="credit-note" copy={copy} />
    </main>
  );
}
