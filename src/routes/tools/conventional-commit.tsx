import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import GenerateTool, { Field, inputClass, type GeneratedOutput } from '../../components/GenerateTool';
import { CalcSelect } from '../../components/CalcExtras';
import { CommitPreview } from '../generate-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { COMMIT_TYPES, conventionalCommit } from '@core/generate/git';
import copy from '../../catalogue/conventional-commit/copy';

const area = 'box-border w-full rounded border border-border bg-bg p-3 text-sm text-fg';

/** Conventional Commit Builder (English only; see src/catalogue). */
export default function Tool() {
  useSeo('conventional-commit', copy);
  const [type, setType] = createSignal<string>('feat');
  const [scope, setScope] = createSignal('');
  const [description, setDescription] = createSignal('');
  const [body, setBody] = createSignal('');
  const [breaking, setBreaking] = createSignal('');
  const [footers, setFooters] = createSignal('');

  function generate(): GeneratedOutput[] {
    const { message, warnings } = conventionalCommit({
      type: type(),
      scope: scope(),
      description: description(),
      body: body(),
      breaking: breaking(),
      footers: footers(),
    });
    if (!message) return [];
    return [{ label: 'Commit message', text: message, rows: Math.min(14, message.split('\n').length + 1), notes: warnings }];
  }

  const line = (id: string, label: string, get: () => string, set: (v: string) => void, hint: string) => (
    <Field id={id} label={label} hint={hint}>
      <input
        id={id}
        type="text"
        value={get()}
        onInput={(e) => set(e.currentTarget.value)}
        aria-describedby={`${id}-hint`}
        class={inputClass}
      />
    </Field>
  );

  const block = (id: string, label: string, get: () => string, set: (v: string) => void, hint: string, mono = false) => (
    <Field id={id} label={label} hint={hint}>
      <textarea
        id={id}
        rows={3}
        value={get()}
        onInput={(e) => set(e.currentTarget.value)}
        aria-describedby={`${id}-hint`}
        class={mono ? `${area} font-mono` : area}
      />
    </Field>
  );

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="conventional-commit" preview={CommitPreview}>
        {copy.heroNote}
      </ToolHero>
      <GenerateTool id="commit" generate={generate} regenerate={false} empty="Write a short description of the change to see the message.">
        <div class="grid gap-4 sm:grid-cols-2">
          <CalcSelect id="commit-type" label="Type" value={type()} onChange={setType} options={COMMIT_TYPES} />
          {line('commit-scope', 'Scope (optional)', scope, setScope, 'The part of the project, such as api or cart.')}
        </div>
        {line('commit-description', 'Description', description, setDescription, 'Short, in the imperative: "add a promo code field".')}
        {block('commit-body', 'Body (optional)', body, setBody, 'Why the change was made. Wrapped at 72 characters.')}
        {line('commit-breaking', 'Breaking change (optional)', breaking, setBreaking, 'What stops working for existing users. Adds ! and a BREAKING CHANGE footer.')}
        {block('commit-footers', 'Footers (optional)', footers, setFooters, 'One per line, such as Closes #12.', true)}
      </GenerateTool>
      <ToolContent route="conventional-commit" copy={copy} />
    </main>
  );
}
