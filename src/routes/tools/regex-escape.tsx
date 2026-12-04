import { createSignal } from 'solid-js';
import { Switch } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import TransformTool from '../../components/TransformTool';
import { RegexEscapePreview } from '../text-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { escapeRegex } from '@core/text/regex-escape';
import copy from '../../catalogue/regex-escape/copy';

/** Regex Escape (English only; see src/catalogue). */
export default function Tool() {
  useSeo('regex-escape', copy);
  const [joinLines, setJoinLines] = createSignal(false);
  const [verbose, setVerbose] = createSignal(false);

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="regex-escape" preview={RegexEscapePreview}>
        {copy.heroNote}
      </ToolHero>
      <TransformTool
        id="regex-escape"
        inputLabel="Text to match"
        outputLabel="Pattern"
        placeholder="price (USD): $4.99?"
        transform={(s) => escapeRegex(s, { joinLines: joinLines(), verbose: verbose() })}
        options={
          <>
            <label class="flex items-center gap-3 text-sm text-fg">
              <Switch checked={joinLines()} onChange={setJoinLines} />
              Match any line (join lines with |)
            </label>
            <label class="flex items-center gap-3 text-sm text-fg">
              <Switch checked={verbose()} onChange={setVerbose} />
              Also escape spaces and # (verbose mode)
            </label>
          </>
        }
      />
      <ToolContent route="regex-escape" copy={copy} />
    </main>
  );
}
