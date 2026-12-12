import { createSignal, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import ToolContent from '../tool-content';
import { Pills } from '../../components/ImageGeometryShell';
import { Preview } from '../previews/bcrypt-generator';
import { useSeo } from '../../lib/seo';
import { runOnce, workerOrNull } from '@core/workers/once';
import { BCRYPT_MAX_BYTES, parseBcrypt, passwordBytes, type BcryptRequest, type BcryptResult } from '@core/crypto/bcrypt';
import copy from '../../catalogue/bcrypt-generator/copy';

/**
 * Bcrypt Generator & Checker (English only; see src/catalogue).
 *
 * Hash a password, or check one against a hash. The work factor is offered as
 * the outcome people choose it for (how long a login should take), and the
 * page reports the time it really took on this device.
 */

const COSTS = [
  { value: '10', label: '10 (common default)' },
  { value: '12', label: '12 (recommended)' },
  { value: '13', label: '13' },
  { value: '14', label: '14 (slow)' },
] as const;
type Cost = (typeof COSTS)[number]['value'];

const worker = () => workerOrNull(() => new Worker(new URL('../../core/crypto/bcrypt.worker.ts', import.meta.url), { type: 'module' }));
const run = (req: BcryptRequest) => runOnce<BcryptRequest, BcryptResult>(worker(), req, { fallback: async (r) => (await import('@core/crypto/bcrypt')).bcryptJob(r) });

const field = 'box-border min-h-11 w-full rounded border border-border bg-surface px-3 font-mono text-sm text-fg';

function LongWarning(props: { password: string }) {
  return (
    <Show when={passwordBytes(props.password) > BCRYPT_MAX_BYTES}>
      <p class="m-0 mt-2 rounded border border-warning bg-warning-soft p-2 text-xs text-fg">
        This password is {passwordBytes(props.password)} bytes. Bcrypt only reads the first {BCRYPT_MAX_BYTES}, so anything after that makes no difference to the hash.
      </p>
    </Show>
  );
}

export default function Tool() {
  useSeo('bcrypt-generator', copy);
  const [password, setPassword] = createSignal('');
  const [cost, setCost] = createSignal<Cost>('12');
  const [hash, setHash] = createSignal('');
  const [took, setTook] = createSignal(0);
  const [hashing, setHashing] = createSignal(false);
  const [hashError, setHashError] = createSignal('');
  const [copied, setCopied] = createSignal(false);

  const [checkPassword, setCheckPassword] = createSignal('');
  const [checkHash, setCheckHash] = createSignal('');
  const [checking, setChecking] = createSignal(false);
  const [verdict, setVerdict] = createSignal<boolean | null>(null);
  const [checkError, setCheckError] = createSignal('');

  async function makeHash() {
    setHashing(true);
    setHashError('');
    setHash('');
    setCopied(false);
    const started = performance.now();
    try {
      const r = (await run({ kind: 'hash', password: password(), cost: Number(cost()) })) as { hash: string };
      setTook(Math.round(performance.now() - started));
      setHash(r.hash);
    } catch (err) {
      setHashError(err instanceof Error ? err.message : 'The hash could not be made.');
    } finally {
      setHashing(false);
    }
  }

  async function check() {
    setChecking(true);
    setCheckError('');
    setVerdict(null);
    try {
      const r = (await run({ kind: 'check', password: checkPassword(), hash: checkHash() })) as { match: boolean };
      setVerdict(r.match);
    } catch (err) {
      setCheckError(err instanceof Error ? err.message : 'The hash could not be checked.');
    } finally {
      setChecking(false);
    }
  }

  const parts = () => parseBcrypt(checkHash());

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="bcrypt-generator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8 space-y-10">
        <section class="space-y-4" aria-labelledby="bcrypt-hash-h">
          <h2 id="bcrypt-hash-h" class="m-0 text-lg font-semibold">Make a hash</h2>
          <div>
            <label class="mb-2 block text-sm font-medium" for="bcrypt-password">Password</label>
            <input id="bcrypt-password" type="text" autocomplete="off" spellcheck={false} value={password()} onInput={(e) => setPassword(e.currentTarget.value)} class={field} />
            <LongWarning password={password()} />
          </div>
          <Pills label="Cost (each step doubles the time)" options={COSTS} value={cost()} onChange={setCost} />
          <Button onClick={() => void makeHash()} disabled={hashing()}>
            {hashing() ? 'Hashing…' : 'Hash it'}
          </Button>
          <Show when={hashError()}>
            <p class="m-0 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">{hashError()}</p>
          </Show>
          <Show when={hash()}>
            <div class="space-y-2" role="status">
              <label class="block text-sm font-medium" for="bcrypt-out">Hash</label>
              <input id="bcrypt-out" readOnly value={hash()} class={field} onFocus={(e) => e.currentTarget.select()} />
              <p class="m-0 text-xs text-muted">
                Took {took().toLocaleString('en')} ms on this device at cost {cost()}. A new random salt is made each time, so hashing the same password again gives a different hash that still checks.
              </p>
              <Button
                onClick={() => {
                  void navigator.clipboard.writeText(hash());
                  setCopied(true);
                }}
              >
                {copied() ? 'Copied' : 'Copy hash'}
              </Button>
            </div>
          </Show>
        </section>

        <section class="space-y-4" aria-labelledby="bcrypt-check-h">
          <h2 id="bcrypt-check-h" class="m-0 text-lg font-semibold">Check a password against a hash</h2>
          <div>
            <label class="mb-2 block text-sm font-medium" for="bcrypt-check-password">Password</label>
            <input id="bcrypt-check-password" type="text" autocomplete="off" spellcheck={false} value={checkPassword()} onInput={(e) => { setCheckPassword(e.currentTarget.value); setVerdict(null); }} class={field} />
            <LongWarning password={checkPassword()} />
          </div>
          <div>
            <label class="mb-2 block text-sm font-medium" for="bcrypt-check-hash">Bcrypt hash</label>
            <input id="bcrypt-check-hash" type="text" autocomplete="off" spellcheck={false} placeholder="$2b$12$…" value={checkHash()} onInput={(e) => { setCheckHash(e.currentTarget.value); setVerdict(null); }} class={field} />
            <Show when={parts()}>
              {(p) => (
                <p class="m-0 mt-1 text-xs text-muted">
                  Version {p().version}, cost {p().cost}, salt {p().salt}
                </p>
              )}
            </Show>
          </div>
          <Button onClick={() => void check()} disabled={checking() || !checkHash().trim()}>
            {checking() ? 'Checking…' : 'Check'}
          </Button>
          <Show when={checkError()}>
            <p class="m-0 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">{checkError()}</p>
          </Show>
          <Show when={verdict() !== null}>
            <p class={`m-0 rounded border p-3 text-sm font-medium text-fg ${verdict() ? 'border-success bg-success-soft' : 'border-danger bg-danger-soft'}`} role="status">
              {verdict() ? 'Match. This password produces this hash.' : 'No match. This password does not produce this hash.'}
            </p>
          </Show>
        </section>
      </div>
      <ToolContent route="bcrypt-generator" copy={copy} />
    </main>
  );
}
