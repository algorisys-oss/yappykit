import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { type CalcSection } from '../../components/CalcTool';
import { CaseConverterPreview } from '../text-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { CASES, convertCase } from '@core/text/case';
import copy from '../../catalogue/case-converter/copy';

/** Case Converter: every case at once, each with its own Copy (English only; see src/catalogue). */
export default function Tool() {
  useSeo('case-converter', copy);
  const [text, setText] = createSignal('');

  function compute(): CalcSection[] | null {
    if (text().trim() === '') return null;
    return [{ rows: CASES.map((c) => ({ label: c.label, value: convertCase(text(), c.id) })) }];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="case-converter" preview={CaseConverterPreview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="case-converter" compute={compute} empty="Type a name or a phrase, such as user profile id.">
        <div>
          <label class="mb-1 block text-sm font-medium" for="case-converter-input">
            Text
          </label>
          <textarea
            id="case-converter-input"
            value={text()}
            onInput={(e) => setText(e.currentTarget.value)}
            placeholder="user profile id"
            spellcheck={false}
            class="box-border h-28 w-full rounded border border-border bg-bg p-3 font-mono text-sm text-fg"
          />
          <p class="mt-1 text-xs text-muted">One name per line to convert a list.</p>
        </div>
      </CalcTool>
      <ToolContent route="case-converter" copy={copy} />
    </main>
  );
}
