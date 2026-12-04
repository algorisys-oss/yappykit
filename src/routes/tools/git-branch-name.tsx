import { createSignal } from 'solid-js';
import { Switch } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import GenerateTool, { Field, clampInt, inputClass, type GeneratedOutput } from '../../components/GenerateTool';
import { CalcSelect } from '../../components/CalcExtras';
import { BranchNamePreview } from '../generate-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { branchName } from '@core/generate/git';
import copy from '../../catalogue/git-branch-name/copy';

const TYPES = [
  { value: 'feature', label: 'feature' },
  { value: 'bugfix', label: 'bugfix' },
  { value: 'hotfix', label: 'hotfix' },
  { value: 'release', label: 'release' },
  { value: 'chore', label: 'chore' },
  { value: 'docs', label: 'docs' },
  { value: '', label: 'none' },
] as const;

const SEPARATORS = [
  { value: '-', label: 'Dash (-)' },
  { value: '_', label: 'Underscore (_)' },
] as const;

/** Git Branch Name Generator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('git-branch-name', copy);
  const [type, setType] = createSignal<string>('feature');
  const [ticket, setTicket] = createSignal('PROJ-123');
  const [description, setDescription] = createSignal('Add login page');
  const [separator, setSeparator] = createSignal<'-' | '_'>('-');
  const [lowerTicket, setLowerTicket] = createSignal(false);
  const [maxLength, setMaxLength] = createSignal('60');

  function generate(): GeneratedOutput[] {
    const name = branchName({
      type: type(),
      ticket: ticket(),
      description: description(),
      separator: separator(),
      lowerTicket: lowerTicket(),
      maxLength: clampInt(maxLength(), 10, 250, 60),
    });
    if (!name) return [];
    return [
      { label: 'Branch name', text: name, rows: 1, notes: [`${name.length} characters.`] },
      { label: 'Command', text: `git switch -c ${name}`, rows: 1, notes: ['Needs Git 2.23 or later. On older versions, use git checkout -b.'] },
    ];
  }

  const text = (id: string, label: string, get: () => string, set: (v: string) => void, hint?: string) => (
    <Field id={id} label={label} hint={hint}>
      <input
        id={id}
        type="text"
        value={get()}
        onInput={(e) => set(e.currentTarget.value)}
        spellcheck={false}
        aria-describedby={hint ? `${id}-hint` : undefined}
        class={inputClass}
      />
    </Field>
  );

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="git-branch-name" preview={BranchNamePreview}>
        {copy.heroNote}
      </ToolHero>
      <GenerateTool id="branch" generate={generate} regenerate={false} empty="Type a ticket or a description to get a branch name.">
        <div class="grid gap-4 sm:grid-cols-2">
          <CalcSelect id="branch-type" label="Type" value={type()} onChange={setType} options={TYPES} />
          {text('branch-ticket', 'Ticket', ticket, setTicket, 'Such as PROJ-123. Leave empty if there is none.')}
        </div>
        {text('branch-description', 'Description', description, setDescription)}
        <div class="grid gap-4 sm:grid-cols-2">
          <CalcSelect id="branch-separator" label="Separator" value={separator()} onChange={setSeparator} options={SEPARATORS} />
          <Field id="branch-max" label="Max length" hint="The description is cut at a whole word to fit.">
            <input
              id="branch-max"
              type="number"
              min="10"
              max="250"
              inputMode="numeric"
              value={maxLength()}
              onInput={(e) => setMaxLength(e.currentTarget.value)}
              aria-describedby="branch-max-hint"
              class={inputClass}
            />
          </Field>
        </div>
        <label class="flex items-center gap-3 text-sm text-fg">
          <Switch checked={lowerTicket()} onChange={setLowerTicket} />
          Lower-case the ticket
        </label>
      </GenerateTool>
      <ToolContent route="git-branch-name" copy={copy} />
    </main>
  );
}
