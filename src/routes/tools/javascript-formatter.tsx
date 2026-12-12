import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import AsyncTransformTool from '../../components/AsyncTransformTool';
import { CheckField } from '../../components/DesignControls';
import { Pills } from '../../components/ImageGeometryShell';
import { Preview } from '../previews/javascript-formatter';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { runOnce, workerOrNull } from '@core/workers/once';
import type { JsRequest } from '@core/js/js.worker';
import type { FormatOptions } from '@core/js/format';
import copy from '../../catalogue/javascript-formatter/copy';

/**
 * JavaScript Formatter (English only; see src/catalogue).
 *
 * Prettier with the Babel parser, in a worker, so JSX and current syntax both
 * format and comments are kept.
 */
type Indent = '2' | '4' | 'tab';

export default function Tool() {
  useSeo('javascript-formatter', copy);
  const [indent, setIndent] = createSignal<Indent>('2');
  const [semi, setSemi] = createSignal(true);
  const [singleQuote, setSingleQuote] = createSignal(false);

  const options = (): FormatOptions => ({ indent: indent() === 'tab' ? 'tab' : (Number(indent()) as 2 | 4), semi: semi(), singleQuote: singleQuote() });

  const run = (code: string, signal: AbortSignal) =>
    runOnce<JsRequest, string>(
      workerOrNull(() => new Worker(new URL('../../core/js/js.worker.ts', import.meta.url), { type: 'module' })),
      { kind: 'format', code, options: options() },
      { signal, fallback: async (r) => (await import('@core/js/format')).formatJs(r.code, r.options as FormatOptions) },
    );

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="javascript-formatter" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <AsyncTransformTool
        id="javascript-formatter"
        inputLabel="Your JavaScript"
        outputLabel="Formatted JavaScript"
        placeholder="const total=items.reduce((sum,i)=>sum+i.price,0);if(total>100){applyDiscount()}"
        transform={run}
        deps={options}
        note={(_, out) => {
          const lines = out.split('\n').length - 1;
          return `${lines.toLocaleString('en')} ${lines === 1 ? 'line' : 'lines'}. Formatted with Prettier; comments are kept.`;
        }}
        extension="js"
        options={
          <>
            <Pills
              label="Indent"
              options={[
                { value: '2', label: '2 spaces' },
                { value: '4', label: '4 spaces' },
                { value: 'tab', label: 'Tab' },
              ]}
              value={indent()}
              onChange={setIndent}
            />
            <CheckField id="jsfmt-semi" label="Semicolons" checked={semi()} onChange={setSemi} />
            <CheckField id="jsfmt-quote" label="Single quotes" checked={singleQuote()} onChange={setSingleQuote} />
          </>
        }
      />
      <ToolContent route="javascript-formatter" copy={copy} />
    </main>
  );
}
