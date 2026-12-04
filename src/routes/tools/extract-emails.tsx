import ToolHero from '../../components/ToolHero';
import ExtractTool from '../../components/ExtractTool';
import { Preview } from '../previews/extract-emails';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/extract-emails/copy';

/** Extract Emails (English only; see src/catalogue). */
export default function Tool() {
  useSeo('extract-emails', copy);
  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="extract-emails" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <ExtractTool
        tool="extract-emails"
        kind="emails"
        noun={['email address', 'email addresses']}
        placeholder="Paste an email thread, a web page or a spreadsheet column"
        note="This finds text shaped like an email address. It does not check that the mailbox exists."
      />
      <ToolContent route="extract-emails" copy={copy} />
    </main>
  );
}
