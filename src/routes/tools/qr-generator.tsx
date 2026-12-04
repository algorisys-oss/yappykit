import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import { Field } from '../../components/GenerateTool';
import QrResult from '../../components/QrResult';
import { Preview } from '../previews/qr-generator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/qr-generator/copy';

/**
 * QR Code Generator (English only; see src/catalogue).
 *
 * The visitor types what the code holds and says where it will live; the
 * error-correction level, and so the code's size, follow from that.
 */
export default function Tool() {
  useSeo('qr-generator', copy);
  const [text, setText] = createSignal('');

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="qr-generator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8">
        <Field id="qr-text" label="Text or link" hint="A web address, a short message, anything up to about 2,900 characters. Shorter text makes a simpler code that scans faster.">
          <textarea
            id="qr-text"
            rows={3}
            value={text()}
            placeholder="https://example.com/menu"
            spellcheck={false}
            onInput={(e) => setText(e.currentTarget.value)}
            aria-describedby="qr-text-hint"
            class="box-border w-full rounded border border-border bg-bg p-3 font-mono text-sm text-fg"
          />
        </Field>
      </div>
      <QrResult payload={text()} empty="Type something above and the code appears here." alt={`QR code holding: ${text()}`} name="qr-code" />
      <ToolContent route="qr-generator" copy={copy} />
    </main>
  );
}
