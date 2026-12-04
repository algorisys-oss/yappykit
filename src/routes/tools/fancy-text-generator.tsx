import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { type CalcSection } from '../../components/CalcTool';
import { LetterStyleNote } from '../../components/LetterStyleTool';
import { Preview } from '../previews/fancy-text-generator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { styleAll } from '@core/text/letter-styles';
import copy from '../../catalogue/fancy-text-generator/copy';

/** Fancy Text Generator: every letter style at once, each with its own Copy (English only; see src/catalogue). */
export default function Tool() {
  useSeo('fancy-text-generator', copy);
  const [text, setText] = createSignal('');

  function compute(): CalcSection[] | null {
    if (text().trim() === '') return null;
    return [{ rows: styleAll(text()).map((s) => ({ label: s.label, value: s.text })) }];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="fancy-text-generator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="fancy-text-generator" compute={compute} empty="Type a name or a short line, such as your bio.">
        <div>
          <label class="mb-1 block text-sm font-medium" for="fancy-text-generator-input">
            Text
          </label>
          <textarea
            id="fancy-text-generator-input"
            value={text()}
            onInput={(e) => setText(e.currentTarget.value)}
            placeholder="Your name here"
            spellcheck={false}
            class="box-border h-28 w-full rounded border border-border bg-bg p-3 text-sm text-fg"
          />
        </div>
        <LetterStyleNote />
      </CalcTool>
      <ToolContent route="fancy-text-generator" copy={copy} />
    </main>
  );
}
