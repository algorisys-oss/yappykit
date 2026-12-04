import ToolHero from '../../components/ToolHero';
import BusinessDocTool, { type DocKind } from '../../components/BusinessDocTool';
import { Preview } from '../previews/bill-generator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/bill-generator/copy';

/** The wording that makes the shared business-document form a bill generator. */
const KIND: DocKind = {
  id: 'bill',
  title: 'Bill',
  numberLabel: 'Bill number',
  numberDefault: 'B-001',
  issueLabel: 'Date',
  sellerLabel: 'From',
  buyerLabel: 'Bill to',
  dates: [],
  totalLabel: 'Total',
  payment: true,
  notesPlaceholder: 'Thank you. Please visit again.',
};

/** Bill Generator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('bill-generator', copy);
  return (
    <main class="mx-auto max-w-5xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="bill-generator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <BusinessDocTool kind={KIND} />
      <ToolContent route="bill-generator" copy={copy} />
    </main>
  );
}
