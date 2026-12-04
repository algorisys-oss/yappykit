import { createSignal, onMount, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import GenerateTool, { Field, Gate, inputClass, type GeneratedOutput } from '../../components/GenerateTool';
import { SshKeyPreview } from '../generate-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { probeEd25519 } from '@core/capability';
import { packSshKey, sshFingerprint, sshKeyMaterial, type SshKeyMaterial, type SshKeyType } from '@core/crypto/ssh';
import copy from '../../catalogue/ssh-key-generator/copy';

const ED25519_OFF =
  'Ed25519 is turned off: this browser’s WebCrypto cannot make Ed25519 keys. It needs Chrome or Edge 137, Firefox 129 or Safari 17. RSA 4096 works here.';

/**
 * SSH Key Generator (English only; see src/catalogue). The key material is
 * kept per Regenerate press, so editing the comment repackages the same key
 * instead of making a new one. Nothing leaves the page.
 */
export default function Tool() {
  useSeo('ssh-key-generator', copy);
  const [type, setType] = createSignal<SshKeyType>('ed25519');
  const [comment, setComment] = createSignal('');
  // null until probed: the default type depends on the answer.
  const [ed25519, setEd25519] = createSignal<boolean | null>(null);

  onMount(() =>
    void probeEd25519().then((ok) => {
      if (!ok) setType('rsa');
      setEd25519(ok);
    }),
  );

  // The promise, not the key: typing during a slow RSA run must not start a second one.
  let made: { round: number; type: SshKeyType; material: Promise<SshKeyMaterial> } | null = null;

  async function generate(round: number): Promise<GeneratedOutput[]> {
    const t = type();
    const c = comment();
    if (!made || made.round !== round || made.type !== t) {
      made = { round, type: t, material: sshKeyMaterial(t) };
    }
    const k = packSshKey(await made.material, c);
    const fingerprint = await sshFingerprint(k.publicKey);
    const file = t === 'ed25519' ? 'id_ed25519' : 'id_rsa';
    return [
      {
        label: 'Public key',
        text: k.publicKey,
        filename: `${file}.pub`,
        rows: t === 'ed25519' ? 2 : 5,
        notes: ['Paste this line into GitHub (Settings, SSH and GPG keys) or a server’s ~/.ssh/authorized_keys.'],
      },
      {
        label: `Private key (${file})`,
        text: k.privateKey,
        filename: file,
        rows: t === 'ed25519' ? 7 : 12,
        notes: [
          `No passphrase. Save it in ~/.ssh, run chmod 600 ~/.ssh/${file}, then add a passphrase with ssh-keygen -p -f ~/.ssh/${file}.`,
        ],
      },
      { label: 'Fingerprint', text: fingerprint, rows: 1, notes: [`ssh-keygen -lf ~/.ssh/${file}.pub should print the same.`] },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="ssh-key-generator" preview={SshKeyPreview}>
        {copy.heroNote}
      </ToolHero>
      <Gate tool="ssh-key-generator">
        <Show when={ed25519() !== null}>
          <GenerateTool
            id="ssh"
            generate={generate}
            busy={type() === 'rsa' ? 'Making a 4096-bit RSA key. This can take a few seconds.' : 'Making the key pair…'}
            footnote="Made on this device by your browser’s WebCrypto. Nothing is uploaded or stored."
          >
            <Field id="ssh-type" label="Key type" hint={ed25519() === false ? ED25519_OFF : undefined}>
              <select
                id="ssh-type"
                value={type()}
                onChange={(e) => setType(e.currentTarget.value as SshKeyType)}
                aria-describedby={ed25519() === false ? 'ssh-type-hint' : undefined}
                class={inputClass}
              >
                <option value="ed25519" disabled={ed25519() === false}>
                  Ed25519 (recommended)
                </option>
                <option value="rsa">RSA 4096</option>
              </select>
            </Field>
            <Field id="ssh-comment" label="Comment" hint="A label to tell keys apart, such as you@laptop. Changing it keeps the same key.">
              <input
                id="ssh-comment"
                type="text"
                autocomplete="off"
                spellcheck={false}
                value={comment()}
                onInput={(e) => setComment(e.currentTarget.value)}
                aria-describedby="ssh-comment-hint"
                placeholder="you@laptop"
                class={inputClass}
              />
            </Field>
          </GenerateTool>
        </Show>
      </Gate>
      <ToolContent route="ssh-key-generator" copy={copy} />
    </main>
  );
}
