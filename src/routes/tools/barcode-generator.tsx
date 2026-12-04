import { createMemo, createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import { CheckField, TextField } from '../../components/DesignControls';
import CodeImage from '../../components/CodeImage';
import { Preview } from '../previews/barcode-generator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { encodeCode128 } from '@core/barcode/code128';
import { linearSvg } from '@core/barcode/svg';
import copy from '../../catalogue/barcode-generator/copy';

/**
 * Barcode Generator, Code 128 (English only; see src/catalogue).
 *
 * The code sets are chosen for the visitor: digits pack two to a bar pattern
 * where that makes the code shorter, so nobody has to know what B and C mean.
 */
export default function Tool() {
  useSeo('barcode-generator', copy);
  const [text, setText] = createSignal('');
  const [label, setLabel] = createSignal(true);

  const made = createMemo(() => {
    if (text() === '') return { code: null, error: '' };
    try {
      return { code: encodeCode128(text()), error: '' };
    } catch (err) {
      return { code: null, error: err instanceof Error ? err.message : 'This text could not be made into a barcode.' };
    }
  });

  const describeSets = (sets: Array<'B' | 'C'>) =>
    sets.length === 1
      ? sets[0] === 'C'
        ? 'All digits, packed two to a symbol (code set C).'
        : 'One character per symbol (code set B).'
      : `Switches code sets ${sets.length - 1} time${sets.length > 2 ? 's' : ''} (${sets.join(' then ')}) so the run of digits packs two to a symbol.`;

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="barcode-generator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8 space-y-3 rounded border border-border bg-surface p-4">
        <TextField id="barcode-text" label="Text or number" value={text()} onInput={setText} placeholder="SKU-10042 or 0123456789" mono />
        <CheckField id="barcode-label" label="Print the text under the bars" checked={label()} onChange={setLabel} />
      </div>
      <Show when={made().error}>
        <p class="mt-4 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
          {made().error}
        </p>
      </Show>
      <Show when={text() === ''}>
        <p class="mt-4 text-sm text-muted">Type something above and the barcode appears here.</p>
      </Show>
      <Show when={made().code}>
        {(code) => (
          <div class="mt-6 space-y-3">
            <CodeImage svg={linearSvg(code().modules, label() ? text() : '')} alt={`Code 128 barcode for ${text()}`} name="barcode-code128" maxWidth="28rem" />
            <p class="m-0 text-sm text-fg" role="status">
              {code().values.length - 3} data symbols, {code().modules.length + 20} modules wide with the quiet zones. {describeSets(code().sets)}
            </p>
          </div>
        )}
      </Show>
      <ToolContent route="barcode-generator" copy={copy} />
    </main>
  );
}
