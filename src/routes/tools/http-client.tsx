import { createSignal, For, onCleanup, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import RequestForm from '../../components/RequestForm';
import { HttpClientPreview } from '../request-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { emptyRequest, type RequestModel } from '@core/request/model';
import { prettyBody, sendRequest, type SendResult } from '@core/request/send';
import copy from '../../catalogue/http-client/copy';

const size = (n: number) => (n < 1024 ? `${n} B` : n < 1024 * 1024 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`);

const ghost =
  'inline-flex min-h-11 items-center rounded border border-border bg-transparent px-4 text-sm font-medium text-fg transition hover:border-accent disabled:cursor-not-allowed disabled:opacity-50';

/**
 * HTTP Client (English only; see src/catalogue). The request goes from this
 * browser straight to the URL with fetch(); core/request/send says which
 * browser rule got in the way when it fails.
 */
export default function Tool() {
  useSeo('http-client', copy);
  const [request, setRequest] = createSignal<RequestModel>(emptyRequest());
  const [result, setResult] = createSignal<SendResult | null>(null);
  const [sending, setSending] = createSignal(false);
  const [copied, setCopied] = createSignal(false);
  let controller: AbortController | null = null;
  onCleanup(() => controller?.abort());

  async function send() {
    controller?.abort();
    const c = new AbortController();
    controller = c;
    setSending(true);
    setCopied(false);
    setResult(null);
    const r = await sendRequest(request(), {
      fetchImpl: (url, init) => fetch(url, init),
      now: () => performance.now(),
      pageProtocol: location.protocol,
      online: navigator.onLine,
      signal: c.signal,
    });
    // A newer Send replaced this one; its result is the one to show.
    if (controller !== c) return;
    controller = null;
    setResult(r);
    setSending(false);
  }

  const success = () => {
    const r = result();
    return r && r.ok ? r : null;
  };
  const failure = () => {
    const r = result();
    return r && !r.ok ? r : null;
  };

  const crossOrigin = (url: string) => {
    try {
      return new URL(url).origin !== location.origin;
    } catch {
      return true;
    }
  };

  async function copyBody(text: string) {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="http-client" preview={HttpClientPreview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8 space-y-6">
        <form
          class="space-y-5 rounded border border-border bg-surface p-4"
          onSubmit={(e) => {
            e.preventDefault();
            void send();
          }}
        >
          <RequestForm id="http" value={request()} onChange={setRequest} />
          <div class="flex flex-wrap items-center gap-2">
            <Button type="submit" disabled={sending() || request().url.trim() === ''}>
              {sending() ? 'Sending…' : 'Send'}
            </Button>
            <Show when={sending()}>
              <button type="button" class={ghost} onClick={() => controller?.abort()}>
                Stop
              </button>
            </Show>
          </div>
          <p class="text-xs text-muted">
            The request goes from your browser straight to this address. It does not pass through YappyKit.
          </p>
        </form>

        <Show when={result()}>
          {(res) => (
            <section aria-live="polite" class="space-y-4">
              <h2 class="text-base font-bold">Response</h2>
              <Show when={res().notes.length}>
                <ul class="list-disc space-y-1 rounded border border-warning bg-warning-soft p-3 ps-8 text-sm text-fg" role="status">
                  <For each={res().notes}>{(n) => <li>{n}</li>}</For>
                </ul>
              </Show>
              <Show when={failure()}>
                {(f) => (
                  <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
                    {f().message}
                  </p>
                )}
              </Show>
              <Show when={success()}>
                {(ok) => (
                  <>
                    <div class="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                      <p class={`font-mono text-lg font-bold ${ok().status < 400 ? 'text-success' : 'text-danger'}`}>
                        {ok().status} {ok().statusText}
                      </p>
                      <p class="text-sm text-muted">
                        {ok().ms.toLocaleString('en')} ms · {size(ok().bytes)}
                      </p>
                    </div>
                    <Show when={ok().redirected}>
                      <p class="text-sm text-muted break-all">
                        Redirected. The reply came from <span class="font-mono text-fg">{ok().url}</span>
                      </p>
                    </Show>

                    <div>
                      <h3 class="mb-2 text-sm font-bold">Headers</h3>
                      <dl class="divide-y divide-border rounded border border-border">
                        <For each={ok().headers}>
                          {([name, value]) => (
                            <div class="grid gap-x-3 gap-y-1 px-3 py-2 sm:grid-cols-[12rem_minmax(0,1fr)]">
                              <dt class="font-mono text-sm text-muted break-all">{name}</dt>
                              <dd class="m-0 min-w-0 font-mono text-sm text-fg break-all">{value}</dd>
                            </div>
                          )}
                        </For>
                      </dl>
                      <Show when={crossOrigin(ok().url)}>
                        <p class="mt-2 text-xs text-muted">
                          This reply came from another website, so the browser shows only the headers that site chose to expose. It may
                          have sent more.
                        </p>
                      </Show>
                    </div>

                    <div>
                      <h3 class="mb-2 text-sm font-bold">Body</h3>
                      <Show
                        when={!ok().binary}
                        fallback={<p class="text-sm text-muted">The body is binary ({size(ok().bytes)}), so it is not shown as text.</p>}
                      >
                        <Show when={ok().text !== ''} fallback={<p class="text-sm text-muted">The reply has no body.</p>}>
                          <label class="sr-only" for="http-response-body">
                            Response body
                          </label>
                          <textarea
                            id="http-response-body"
                            readOnly
                            spellcheck={false}
                            wrap="off"
                            class="box-border h-72 w-full rounded border border-border bg-surface p-3 font-mono text-sm text-fg"
                            value={prettyBody(ok().text, ok().contentType)}
                          />
                          <div class="mt-2">
                            <Button onClick={() => void copyBody(prettyBody(ok().text, ok().contentType))}>
                              {copied() ? 'Copied' : 'Copy body'}
                            </Button>
                          </div>
                        </Show>
                      </Show>
                    </div>
                  </>
                )}
              </Show>
            </section>
          )}
        </Show>
      </div>
      <ToolContent route="http-client" copy={copy} />
    </main>
  );
}
