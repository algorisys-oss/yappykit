import { createEffect, createMemo, createSignal, For, on, onCleanup, onMount, Show } from 'solid-js';
import { SegmentedControl, Switch } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { Field, Gate, inputClass } from '../../components/GenerateTool';
import { JwtDecoderPreview } from '../generate-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { probeEd25519 } from '@core/capability';
import { decodeJwt, secretBytes, timeClaims, verifyJwt, type DecodedJwt, type TokenStatus } from '@core/crypto/jwt';
import { relativeTime } from '@core/timestamp/timestamp';
import copy from '../../catalogue/jwt-decoder/copy';

const STATUS: Record<TokenStatus, string> = {
  valid: 'Valid now',
  expired: 'Expired',
  'not-yet': 'Not valid yet',
  'no-expiry': 'No expiry',
};

const ED25519_MISSING =
  'This browser’s Web Crypto has no Ed25519, so it cannot check an EdDSA signature. It arrived in Chrome and Edge 137, Firefox 129 and Safari 17. The claims above are still readable.';

type Verdict = { kind: 'ok' | 'bad' | 'error'; text: string };

/**
 * JWT Decoder (English only; see src/catalogue). Decoding is synchronous and
 * runs on every keystroke; verifying is WebCrypto, so it is async and a late
 * answer for an older input is dropped. Token, secret and key stay in memory:
 * never in the URL.
 */
export default function Tool() {
  useSeo('jwt-decoder', copy);
  const [token, setToken] = createSignal('');
  const [verify, setVerify] = createSignal(false);
  const [secret, setSecret] = createSignal('');
  const [encoding, setEncoding] = createSignal<'text' | 'base64'>('text');
  const [publicKey, setPublicKey] = createSignal('');
  const [verdict, setVerdict] = createSignal<Verdict | null>(null);
  const [ed25519, setEd25519] = createSignal<boolean | null>(null);
  const [now, setNow] = createSignal(Date.now());

  onMount(() => {
    void probeEd25519().then(setEd25519);
    // "In 4 minutes" should not go stale while the page is open.
    const timer = setInterval(() => setNow(Date.now()), 15_000);
    onCleanup(() => clearInterval(timer));
  });

  const decoded = createMemo((): { ok: DecodedJwt } | { error: string } | null => {
    if (!token().trim()) return null;
    try {
      return { ok: decodeJwt(token()) };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'This is not a JWT.' };
    }
  });
  const decodeError = () => {
    const d = decoded();
    return d && 'error' in d ? d.error : '';
  };
  const jwt = () => {
    const d = decoded();
    return d && 'ok' in d ? d.ok : null;
  };
  const alg = () => String(jwt()?.header.alg ?? '');
  const isHs = () => /^HS/.test(alg());
  const times = createMemo(() => {
    const j = jwt();
    return j ? timeClaims(j.payload, now()) : null;
  });

  let run = 0;
  createEffect(
    on([jwt, verify, secret, encoding, publicKey, ed25519], async ([j, want, s, enc, pem, ed]) => {
      const mine = ++run;
      setVerdict(null);
      if (!j || !want) return;
      const a = String(j.header.alg ?? '');
      // An unsigned token needs no key: verifyJwt says why it cannot be checked.
      if (a.toLowerCase() !== 'none' && (/^HS/.test(a) ? !s : !pem.trim())) return;
      if (a === 'EdDSA' && ed === false) {
        setVerdict({ kind: 'error', text: ED25519_MISSING });
        return;
      }
      let v: Verdict;
      try {
        const key = /^HS/.test(a) ? { secret: secretBytes(s, enc) } : { pem };
        const ok = await verifyJwt(token(), key);
        v = ok
          ? { kind: 'ok', text: 'Signature verified. This token was signed with this key and has not been changed.' }
          : { kind: 'bad', text: 'Signature does not match. Either the key is wrong or the token was changed after it was signed.' };
      } catch (err) {
        v = { kind: 'error', text: err instanceof Error ? err.message : 'The signature could not be checked.' };
      }
      if (mine === run) setVerdict(v);
    }),
  );

  const pretty = (o: unknown) => JSON.stringify(o, null, 2);
  const box = 'box-border w-full rounded border border-border bg-bg p-3 font-mono text-sm text-fg';

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="jwt-decoder" preview={JwtDecoderPreview}>
        {copy.heroNote}
      </ToolHero>
      <Gate tool="jwt-decoder">
        <div class="mt-8 space-y-6">
          <Field id="jwt-token" label="Token" hint="A leading “Bearer ” from an Authorization header is ignored. The token stays on this page.">
            <textarea
              id="jwt-token"
              rows={5}
              value={token()}
              onInput={(e) => setToken(e.currentTarget.value)}
              spellcheck={false}
              autocomplete="off"
              aria-describedby="jwt-token-hint"
              placeholder="eyJhbGciOi…"
              class={`${box} break-all`}
            />
          </Field>

          <Show when={decodeError()}>
            {(msg) => (
              <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
                {msg()}
              </p>
            )}
          </Show>

          <Show when={jwt()}>
            {(j) => (
              <div class="space-y-6">
                <Show when={times()}>
                  {(t) => (
                    <div class="rounded border border-border bg-surface p-4">
                      <p
                        class={`text-sm font-medium ${t().status === 'expired' || t().status === 'not-yet' ? 'text-danger' : 'text-fg'}`}
                        role="status"
                      >
                        {STATUS[t().status]}
                      </p>
                      <dl class="mt-2 space-y-1 text-sm">
                        <For each={t().claims}>
                          {(c) => (
                            <div class="flex flex-wrap gap-x-2">
                              <dt class="font-medium text-muted">{c.label}</dt>
                              <dd class="m-0 text-fg">
                                {c.date.toLocaleString()} ({relativeTime(c.date.getTime(), now())})
                              </dd>
                            </div>
                          )}
                        </For>
                      </dl>
                    </div>
                  )}
                </Show>
                <div>
                  <label class="mb-2 block text-sm font-medium" for="jwt-header">
                    Header
                  </label>
                  <textarea id="jwt-header" readOnly rows={Math.min(8, pretty(j().header).split('\n').length)} value={pretty(j().header)} class={box} />
                </div>
                <div>
                  <label class="mb-2 block text-sm font-medium" for="jwt-claims">
                    Claims
                  </label>
                  <textarea id="jwt-claims" readOnly rows={Math.min(16, pretty(j().payload).split('\n').length)} value={pretty(j().payload)} class={box} />
                </div>

                <div class="space-y-4 rounded border border-border bg-surface p-4">
                  <label class="flex min-h-11 items-center gap-3 text-sm font-medium text-fg">
                    <Switch checked={verify()} onChange={setVerify} />
                    Verify signature
                  </label>
                  <Show when={verify()}>
                    <Show
                      when={isHs()}
                      fallback={
                        <Field id="jwt-public-key" label="Public key (PEM)" hint={`For ${alg() || 'this token'}: a key that starts with BEGIN PUBLIC KEY.`}>
                          <textarea
                            id="jwt-public-key"
                            rows={6}
                            value={publicKey()}
                            onInput={(e) => setPublicKey(e.currentTarget.value)}
                            spellcheck={false}
                            aria-describedby="jwt-public-key-hint"
                            placeholder="-----BEGIN PUBLIC KEY-----"
                            class={box}
                          />
                        </Field>
                      }
                    >
                      <Field id="jwt-secret" label="Secret">
                        <input
                          id="jwt-secret"
                          type="text"
                          autocomplete="off"
                          spellcheck={false}
                          value={secret()}
                          onInput={(e) => setSecret(e.currentTarget.value)}
                          class={`${inputClass} font-mono`}
                        />
                      </Field>
                      <div>
                        <p class="mb-1 text-sm font-medium">Secret is</p>
                        <SegmentedControl
                          aria-label="Secret is"
                          options={[
                            { value: 'text', label: 'Text' },
                            { value: 'base64', label: 'Base64' },
                          ]}
                          value={encoding()}
                          onChange={setEncoding}
                        />
                      </div>
                    </Show>
                    <Show when={verdict()}>
                      {(v) => (
                        <p
                          class={`rounded border p-3 text-sm text-fg ${v().kind === 'ok' ? 'border-success bg-success-soft' : 'border-danger bg-danger-soft'}`}
                          role="status"
                        >
                          {v().text}
                        </p>
                      )}
                    </Show>
                  </Show>
                </div>
              </div>
            )}
          </Show>
        </div>
      </Gate>
      <ToolContent route="jwt-decoder" copy={copy} />
    </main>
  );
}
