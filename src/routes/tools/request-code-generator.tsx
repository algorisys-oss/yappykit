import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import RequestForm from '../../components/RequestForm';
import CodeTargets from '../../components/CodeTargets';
import { RequestCodeGeneratorPreview } from '../request-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import type { RequestModel } from '@core/request/model';
import copy from '../../catalogue/request-code-generator/copy';

/**
 * Request Code Generator (English only; see src/catalogue). Starts on the
 * article's worked example, so the code box is never empty and matches the
 * text below it.
 */
export default function Tool() {
  useSeo('request-code-generator', copy);
  const [request, setRequest] = createSignal<RequestModel>({
    method: 'POST',
    url: 'https://api.example.com/items',
    headers: [{ name: 'Content-Type', value: 'application/json' }],
    body: '{"name":"café"}',
    auth: null,
  });

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="request-code-generator" preview={RequestCodeGeneratorPreview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8 space-y-8">
        <div class="rounded border border-border bg-surface p-4">
          <RequestForm id="rcg" value={request()} onChange={setRequest} />
        </div>
        <section>
          <h2 class="mb-3 text-base font-bold">Code</h2>
          <CodeTargets id="rcg" request={request()} />
        </section>
      </div>
      <ToolContent route="request-code-generator" copy={copy} />
    </main>
  );
}
