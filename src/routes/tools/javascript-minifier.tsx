import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import AsyncTransformTool from '../../components/AsyncTransformTool';
import { sizeNote } from '../../components/TransformTool';
import { CheckField } from '../../components/DesignControls';
import { Preview } from '../previews/javascript-minifier';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { runOnce, workerOrNull } from '@core/workers/once';
import type { JsRequest } from '@core/js/js.worker';
import copy from '../../catalogue/javascript-minifier/copy';

/**
 * JavaScript Minifier (English only; see src/catalogue).
 *
 * terser in a worker: dead code dropped, expressions folded, local names
 * shortened. The note under the result says how much smaller it got.
 */
export default function Tool() {
  useSeo('javascript-minifier', copy);
  const [mangle, setMangle] = createSignal(true);
  const [keepLicense, setKeepLicense] = createSignal(true);

  const run = (code: string, signal: AbortSignal) =>
    runOnce<JsRequest, string>(
      workerOrNull(() => new Worker(new URL('../../core/js/js.worker.ts', import.meta.url), { type: 'module' })),
      { kind: 'minify', code, options: { mangle: mangle(), keepLicense: keepLicense() } },
      { signal, fallback: async (r) => (await import('@core/js/minify')).minifyJs(r.code, (r as Extract<JsRequest, { kind: 'minify' }>).options).then((o) => o.code) },
    );

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="javascript-minifier" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <AsyncTransformTool
        id="javascript-minifier"
        inputLabel="Your JavaScript"
        outputLabel="Minified JavaScript"
        placeholder="function greet(name) { return 'Hello, ' + name; }"
        transform={run}
        deps={() => [mangle(), keepLicense()]}
        note={sizeNote}
        extension="min.js"
        options={
          <>
            <CheckField id="jsmin-mangle" label="Shorten variable names" checked={mangle()} onChange={setMangle} />
            <CheckField id="jsmin-license" label="Keep licence comments (/*! … */)" checked={keepLicense()} onChange={setKeepLicense} />
          </>
        }
      />
      <ToolContent route="javascript-minifier" copy={copy} />
    </main>
  );
}
