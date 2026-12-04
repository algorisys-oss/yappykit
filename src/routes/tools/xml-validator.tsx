import { createMemo, createSignal, Match, Switch } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import { XmlValidatorPreview } from '../format-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { validateXml } from '@core/format/xml';
import { FormatError } from '@core/format/format-error';
import copy from '../../catalogue/xml-validator/copy';

/**
 * XML Validator (English only; see src/catalogue). Not a TransformTool: the
 * answer is a verdict on the text, not new text, so there is nothing to copy
 * or download. It checks as you type with the browser's own XML parser.
 */
export default function Tool() {
  useSeo('xml-validator', copy);
  const [input, setInput] = createSignal('');
  const check = createMemo(() => (input() === '' ? null : validateXml(input())));
  const failed = () => {
    const c = check();
    return c && !c.ok ? c : null;
  };
  const passed = () => {
    const c = check();
    return c && c.ok ? c : null;
  };

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="xml-validator" preview={XmlValidatorPreview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8 space-y-5">
        <div>
          <label class="mb-2 block text-sm font-medium" for="xml-validator-input">
            Your XML
          </label>
          <textarea
            id="xml-validator-input"
            value={input()}
            placeholder={'<order id="7">\n  <item>Tea</item>\n</order>'}
            onInput={(e) => setInput(e.currentTarget.value)}
            spellcheck={false}
            aria-invalid={failed() ? 'true' : undefined}
            aria-describedby="xml-validator-result"
            class={`box-border h-64 w-full rounded border bg-surface p-3 font-mono text-sm text-fg ${failed() ? 'border-danger' : 'border-border'}`}
          />
        </div>
        <div id="xml-validator-result" role="status" aria-live="polite">
          <Switch>
            <Match when={failed()}>
              {(f) => (
                <div class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg">
                  <p class="font-medium">Not well-formed.</p>
                  <p class="mt-1">{new FormatError(f().message, f().line, f().column).message}</p>
                  {f().excerpt.trim() && (
                    <pre class="mt-2 overflow-x-auto rounded border border-border bg-surface p-2 font-mono text-xs">
                      {`${f().line}: ${f().excerpt}`}
                    </pre>
                  )}
                </div>
              )}
            </Match>
            <Match when={passed()}>
              {(ok) => (
                <p class="rounded border border-success bg-success-soft p-3 text-sm text-fg">
                  Well-formed. The root element is &lt;{ok().root}&gt; and the document has{' '}
                  {ok().elements.toLocaleString('en')} {ok().elements === 1 ? 'element' : 'elements'}.
                </p>
              )}
            </Match>
          </Switch>
        </div>
      </div>
      <ToolContent route="xml-validator" copy={copy} />
    </main>
  );
}
