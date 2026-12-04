import ToolHero from '../../components/ToolHero';
import TransformTool from '../../components/TransformTool';
import { UrlCleanerPreview } from '../text-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { cleanUrlsInText } from '@core/text/url-clean';
import copy from '../../catalogue/url-cleaner/copy';

const plural = (n: number, one: string, many: string) => `${n.toLocaleString('en')} ${n === 1 ? one : many}`;

/** URL Cleaner: tracking parameters out of every link in the text (English only; see src/catalogue). */
export default function Tool() {
  useSeo('url-cleaner', copy);

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="url-cleaner" preview={UrlCleanerPreview}>
        {copy.heroNote}
      </ToolHero>
      <TransformTool
        id="url-cleaner"
        inputLabel="Links, or text with links in it"
        outputLabel="Clean"
        placeholder="https://example.com/shoes?size=9&utm_source=newsletter&fbclid=IwAR0x"
        transform={(s) => cleanUrlsInText(s).text}
        note={(input) => {
          const r = cleanUrlsInText(input);
          if (r.links === 0) return 'No http or https links found.';
          return `${plural(r.links, 'link', 'links')} checked, ${plural(r.removed, 'tracking parameter', 'tracking parameters')} removed.`;
        }}
      />
      <ToolContent route="url-cleaner" copy={copy} />
    </main>
  );
}
