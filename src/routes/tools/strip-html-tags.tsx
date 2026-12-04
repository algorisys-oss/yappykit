import { createSignal } from 'solid-js';
import { Switch } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import TransformTool from '../../components/TransformTool';
import { Preview } from '../previews/strip-html-tags';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { checkHtmlSize } from '@core/markdown/from-html';
import { htmlText } from '@core/text/html-text';
import copy from '../../catalogue/strip-html-tags/copy';

/**
 * Strip HTML Tags (English only; see src/catalogue).
 *
 * DOMParser builds an inert document (no script runs, nothing loads) and
 * core/text/html-text reads its text. Both are linear, so this runs on the
 * main thread under the cap in checkHtmlSize.
 */
export default function Tool() {
  useSeo('strip-html-tags', copy);
  const [bullets, setBullets] = createSignal(true);

  const strip = (html: string) => {
    checkHtmlSize(html);
    return htmlText(new DOMParser().parseFromString(html, 'text/html').body, { bullets: bullets() });
  };

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="strip-html-tags" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <TransformTool
        id="strip-html-tags"
        inputLabel="HTML"
        outputLabel="Text"
        transform={strip}
        mono={false}
        placeholder={'<h2>Opening hours</h2>\n<p>Monday to Friday, <b>9 to 5</b>.<br>Closed on public holidays.</p>'}
        options={
          <label class="flex items-center gap-3 text-sm text-fg">
            <Switch checked={bullets()} onChange={setBullets} />
            Keep list bullets and numbers
          </label>
        }
      />
      <ToolContent route="strip-html-tags" copy={copy} />
    </main>
  );
}
