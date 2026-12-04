import ToolHero from '../../components/ToolHero';
import BusinessDocTool, { type DocKind } from '../../components/BusinessDocTool';
import { Preview } from '../previews/quote-generator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/quote-generator/copy';

/** The wording that makes the shared business-document form a quote / estimate generator. */
const KIND: DocKind = {
  id: 'quote',
  title: 'Quote',
  numberLabel: 'Quote number',
  numberDefault: 'Q-001',
  issueLabel: 'Quote date',
  sellerLabel: 'From',
  buyerLabel: 'Prepared for',
  dates: [{ key: 'valid', label: 'Valid until', days: 30 }],
  totalLabel: 'Quoted total',
  terms: 'This quote is valid until the date above. Prices may change after that date.',
  notesPlaceholder: 'What is included, and what is not.',
};

/** Quote / Estimate Generator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('quote-generator', copy);
  return (
    <main class="mx-auto max-w-5xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="quote-generator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <BusinessDocTool kind={KIND} />
      <ToolContent route="quote-generator" copy={copy} />
    </main>
  );
}
