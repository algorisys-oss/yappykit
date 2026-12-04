import { createSignal, For, onMount, Show } from 'solid-js';
import { Button, SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import GenerateTool, { Field, Gate, inputClass, type GeneratedOutput } from '../../components/GenerateTool';
import { JwtGeneratorPreview } from '../generate-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { probeEd25519 } from '@core/capability';
import { JWT_ALGORITHMS, secretBytes, signJwt, type JwtAlgorithm } from '@core/crypto/jwt';
import { generateKeyPair, generateRsaKeyPair } from '@core/crypto/keys';
import { secret as randomSecret } from '@core/generate/ids';
import copy from '../../catalogue/jwt-generator/copy';

const EXPIRES = [
  { label: 'No expiry', seconds: 0 },
  { label: '15 minutes', seconds: 15 * 60 },
  { label: '1 hour', seconds: 3600 },
  { label: '1 day', seconds: 86_400 },
  { label: '7 days', seconds: 7 * 86_400 },
] as const;

const START = `{
  "sub": "1234567890",
  "name": "Jane Doe",
  "admin": true
}`;

const ED25519_OFF = 'EdDSA is turned off: this browser’s Web Crypto has no Ed25519. It needs Chrome or Edge 137, Firefox 129 or Safari 17.';

/** Which kind of key an algorithm signs with, so a key made for one is not offered to another. */
const kindOf = (a: JwtAlgorithm) => (a.startsWith('HS') ? 'secret' : a.startsWith('RS') || a.startsWith('PS') ? 'rsa' : a);

/**
 * JWT Generator (English only; see src/catalogue). Signs on every change to
 * the claims, algorithm or key. Secrets and keys are made and used here and
 * never put in the URL.
 */
export default function Tool() {
  useSeo('jwt-generator', copy);
  const [alg, setAlg] = createSignal<JwtAlgorithm>('HS256');
  const [claims, setClaims] = createSignal(START);
  const [claimsError, setClaimsError] = createSignal('');
  const [secret, setSecret] = createSignal('');
  const [encoding, setEncoding] = createSignal<'text' | 'base64'>('text');
  const [privateKey, setPrivateKey] = createSignal('');
  const [publicKey, setPublicKey] = createSignal('');
  const [madeFor, setMadeFor] = createSignal('');
  const [making, setMaking] = createSignal(false);
  const [keyError, setKeyError] = createSignal('');
  const [ed25519, setEd25519] = createSignal<boolean | null>(null);

  onMount(() => void probeEd25519().then(setEd25519));

  const hs = () => alg().startsWith('HS');

  function pickAlg(a: JwtAlgorithm) {
    // A generated key only fits the kind it was made for; a pasted one is
    // left alone, and signJwt says plainly if it does not fit.
    if (madeFor() && madeFor() !== kindOf(a)) {
      setPrivateKey('');
      setPublicKey('');
      setMadeFor('');
    }
    setAlg(a);
  }

  /** Set or remove one claim in the JSON box, keeping the rest as written. */
  function setClaim(name: string, value: number | undefined) {
    let o: unknown;
    try {
      o = JSON.parse(claims());
    } catch {
      setClaimsError('Fix the claims JSON first, then try again.');
      return;
    }
    if (typeof o !== 'object' || o === null || Array.isArray(o)) {
      setClaimsError('The claims must be a JSON object, in { }.');
      return;
    }
    setClaimsError('');
    const c = { ...(o as Record<string, unknown>) };
    if (value === undefined) delete c[name];
    else c[name] = value;
    setClaims(JSON.stringify(c, null, 2));
  }

  const nowSeconds = () => Math.floor(Date.now() / 1000);

  async function makeKeyPair() {
    const a = alg();
    setMaking(true);
    setKeyError('');
    try {
      const k =
        a === 'ES256' ? await generateKeyPair('P-256')
        : a === 'ES384' ? await generateKeyPair('P-384')
        : a === 'EdDSA' ? await generateKeyPair('Ed25519')
        : await generateRsaKeyPair(2048);
      setPrivateKey(k.privatePem);
      setPublicKey(k.publicPem);
      setMadeFor(kindOf(a));
    } catch {
      setKeyError('This browser could not make that kind of key. Paste a private key instead.');
    } finally {
      setMaking(false);
    }
  }

  async function generate(): Promise<GeneratedOutput[]> {
    // Read every option before the first await, so GenerateTool tracks them.
    const a = alg();
    const text = claims();
    const s = secret();
    const enc = encoding();
    const pem = privateKey();
    const pub = publicKey();

    let payload: unknown;
    try {
      payload = JSON.parse(text);
    } catch {
      throw new Error('The claims are not valid JSON. Check for a missing comma or quote.');
    }
    if (typeof payload !== 'object' || payload === null || Array.isArray(payload)) {
      throw new Error('The claims must be a JSON object, in { }.');
    }
    if (a === 'EdDSA' && ed25519() === false) throw new Error(ED25519_OFF);
    if (a.startsWith('HS') ? !s : !pem.trim()) return [];

    const key = a.startsWith('HS') ? { secret: secretBytes(s, enc) } : { pem };
    const token = await signJwt({ alg: a, typ: 'JWT' }, payload as Record<string, unknown>, key);
    const out: GeneratedOutput[] = [{ label: 'Token', text: token, rows: 5 }];
    if (pub && !a.startsWith('HS')) {
      out.push({
        label: 'Public key (to verify)',
        text: pub,
        filename: 'public.pem',
        mime: 'application/x-pem-file',
        rows: 6,
        notes: ['Give this to whatever checks the token. It can verify tokens but not make them.'],
      });
    }
    return out;
  }

  const box = 'box-border w-full rounded border border-border bg-bg p-3 font-mono text-sm text-fg';
  const quiet =
    'inline-flex min-h-11 items-center rounded border border-border bg-transparent px-3 text-sm font-medium text-fg transition hover:border-accent disabled:cursor-not-allowed disabled:opacity-50';

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="jwt-generator" preview={JwtGeneratorPreview}>
        {copy.heroNote}
      </ToolHero>
      <Gate tool="jwt-generator">
        <GenerateTool
          id="jwt-gen"
          regenerate={false}
          generate={generate}
          empty={hs() ? 'Type a secret, or press Make a random secret, to sign the token.' : 'Paste a private key, or press Make a new key pair, to sign the token.'}
          footnote="Signed on this device. The secret and keys are not sent anywhere."
        >
          <Field id="jwt-gen-alg" label="Algorithm" hint={ed25519() === false ? ED25519_OFF : undefined}>
            <select
              id="jwt-gen-alg"
              value={alg()}
              onChange={(e) => pickAlg(e.currentTarget.value as JwtAlgorithm)}
              class={inputClass}
            >
              <For each={JWT_ALGORITHMS}>
                {(a) => (
                  <option value={a} disabled={a === 'EdDSA' && ed25519() === false}>
                    {a === 'EdDSA' ? 'EdDSA (Ed25519)' : a}
                  </option>
                )}
              </For>
            </select>
          </Field>

          <Field id="jwt-gen-claims" label="Claims (JSON)">
            <textarea
              id="jwt-gen-claims"
              rows={8}
              value={claims()}
              onInput={(e) => {
                setClaims(e.currentTarget.value);
                setClaimsError('');
              }}
              spellcheck={false}
              class={box}
            />
          </Field>
          <div class="flex flex-wrap items-end gap-3">
            <button type="button" class={quiet} onClick={() => setClaim('iat', nowSeconds())}>
              Add issued-at (iat)
            </button>
            <div>
              <label class="mb-1 block text-sm font-medium" for="jwt-gen-exp">
                Expires in
              </label>
              <select
                id="jwt-gen-exp"
                class={inputClass}
                onChange={(e) => {
                  const s = Number(e.currentTarget.value);
                  setClaim('exp', s ? nowSeconds() + s : undefined);
                }}
              >
                <For each={EXPIRES}>{(x) => <option value={x.seconds}>{x.label}</option>}</For>
              </select>
            </div>
          </div>
          <Show when={claimsError()}>
            <p class="text-sm text-danger" role="alert">
              {claimsError()}
            </p>
          </Show>

          <Show
            when={hs()}
            fallback={
              <div class="space-y-3">
                <Field id="jwt-gen-key" label="Private key (PEM, PKCS#8)" hint="Starts with BEGIN PRIVATE KEY. It is used here and never sent anywhere.">
                  <textarea
                    id="jwt-gen-key"
                    rows={6}
                    value={privateKey()}
                    onInput={(e) => {
                      setPrivateKey(e.currentTarget.value);
                      setPublicKey('');
                      setMadeFor('');
                    }}
                    spellcheck={false}
                    aria-describedby="jwt-gen-key-hint"
                    placeholder="-----BEGIN PRIVATE KEY-----"
                    class={box}
                  />
                </Field>
                <Button onClick={() => void makeKeyPair()} disabled={making() || (alg() === 'EdDSA' && ed25519() === false)}>
                  {making() ? 'Making a key pair…' : 'Make a new key pair'}
                </Button>
                <Show when={keyError()}>
                  <p class="text-sm text-danger" role="alert">
                    {keyError()}
                  </p>
                </Show>
              </div>
            }
          >
            <div class="space-y-3">
              <Field id="jwt-gen-secret" label="Secret">
                <input
                  id="jwt-gen-secret"
                  type="text"
                  autocomplete="off"
                  spellcheck={false}
                  value={secret()}
                  onInput={(e) => setSecret(e.currentTarget.value)}
                  class={`${inputClass} font-mono`}
                />
              </Field>
              <div class="flex flex-wrap items-end gap-3">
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
                <button
                  type="button"
                  class={quiet}
                  onClick={() => {
                    // 32 bytes: the size RFC 7518 asks for with HS256.
                    setSecret(randomSecret(32, 'base64url'));
                    setEncoding('base64');
                  }}
                >
                  Make a random secret
                </button>
              </div>
            </div>
          </Show>
        </GenerateTool>
      </Gate>
      <ToolContent route="jwt-generator" copy={copy} />
    </main>
  );
}
