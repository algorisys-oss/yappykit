import { createMemo, createSignal, For, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import { ControlGroup, TextField } from '../../components/DesignControls';
import { Field } from '../../components/GenerateTool';
import QrResult from '../../components/QrResult';
import { Preview } from '../previews/vcard-qr';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { vcardPayload, type Contact } from '@core/qr/vcard';
import copy from '../../catalogue/vcard-qr/copy';

type Key = keyof Contact;

const PERSON: ReadonlyArray<{ key: Key; label: string; placeholder?: string }> = [
  { key: 'first', label: 'First name' },
  { key: 'last', label: 'Last name' },
  { key: 'org', label: 'Organisation' },
  { key: 'title', label: 'Job title' },
];
const REACH: ReadonlyArray<{ key: Key; label: string; placeholder?: string }> = [
  { key: 'mobile', label: 'Mobile phone', placeholder: '+44 7700 900123' },
  { key: 'work', label: 'Work phone' },
  { key: 'email', label: 'Email' },
  { key: 'url', label: 'Website', placeholder: 'https://example.com' },
];
const ADDRESS: ReadonlyArray<{ key: Key; label: string; placeholder?: string }> = [
  { key: 'street', label: 'Street' },
  { key: 'city', label: 'City' },
  { key: 'region', label: 'State or region' },
  { key: 'postcode', label: 'Postcode' },
  { key: 'country', label: 'Country' },
];

/**
 * vCard QR Code (English only; see src/catalogue).
 *
 * A contact card as a QR code: scanning it offers to save the contact. Empty
 * fields are left out, because every line makes the code denser.
 */
export default function Tool() {
  useSeo('vcard-qr', copy);
  const [contact, setContact] = createSignal<Contact>({});
  const set = (key: Key, v: string) => setContact((c) => ({ ...c, [key]: v }));
  const any = () => Object.values(contact()).some((v) => (v ?? '').trim() !== '');

  const built = createMemo(() => {
    if (!any()) return { payload: '', error: '' };
    try {
      return { payload: vcardPayload(contact()), error: '' };
    } catch (err) {
      return { payload: '', error: err instanceof Error ? err.message : 'This contact could not be built.' };
    }
  });

  const fields = (list: typeof PERSON) => (
    <div class="grid gap-3 sm:grid-cols-2">
      <For each={list}>
        {(f) => <TextField id={`vcard-${f.key}`} label={f.label} value={contact()[f.key] ?? ''} onInput={(v) => set(f.key, v)} placeholder={f.placeholder} />}
      </For>
    </div>
  );

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="vcard-qr" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8 space-y-6 rounded border border-border bg-surface p-4">
        <ControlGroup legend="Who">{fields(PERSON)}</ControlGroup>
        <ControlGroup legend="How to reach them">{fields(REACH)}</ControlGroup>
        <ControlGroup legend="Address">{fields(ADDRESS)}</ControlGroup>
        <Field id="vcard-note" label="Note">
          <textarea
            id="vcard-note"
            rows={2}
            value={contact().note ?? ''}
            onInput={(e) => set('note', e.currentTarget.value)}
            class="box-border w-full rounded border border-border bg-bg p-3 text-sm text-fg"
          />
        </Field>
      </div>
      <Show when={built().payload}>
        <div class="mt-4">
          <label class="mb-1 block text-sm font-medium" for="vcard-text">
            vCard text inside the code
          </label>
          <textarea
            id="vcard-text"
            readOnly
            rows={Math.min(10, built().payload.split('\n').length)}
            value={built().payload}
            spellcheck={false}
            class="box-border w-full rounded border border-border bg-bg p-3 font-mono text-xs text-fg"
          />
        </div>
      </Show>
      <QrResult
        payload={built().payload}
        error={built().error}
        empty="Fill in a name or an organisation and the code appears here."
        alt="QR code holding a contact card"
        name="contact-qr"
      />
      <ToolContent route="vcard-qr" copy={copy} />
    </main>
  );
}
