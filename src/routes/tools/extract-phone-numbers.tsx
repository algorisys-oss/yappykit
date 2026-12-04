import ToolHero from '../../components/ToolHero';
import ExtractTool from '../../components/ExtractTool';
import { Preview } from '../previews/extract-phone-numbers';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/extract-phone-numbers/copy';

/** Extract Phone Numbers (English only; see src/catalogue). */
export default function Tool() {
  useSeo('extract-phone-numbers', copy);
  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="extract-phone-numbers" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <ExtractTool
        tool="extract-phone-numbers"
        kind="phones"
        noun={['phone number', 'phone numbers']}
        placeholder="Paste a contact list, an email signature or a web page"
        note="Finds 7 to 15 digits with an optional +country code and (area code). It cannot tell a phone number from an order number of the same shape, and skips dates like 2024-05-01."
      />
      <ToolContent route="extract-phone-numbers" copy={copy} />
    </main>
  );
}
