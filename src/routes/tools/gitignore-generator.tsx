import { createSignal, For } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import GenerateTool, { Field, type GeneratedOutput } from '../../components/GenerateTool';
import { GitignorePreview } from '../generate-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { combineGitignore, GITIGNORE_TEMPLATES, type GitignoreTemplate } from '@core/generate/gitignore';
import copy from '../../catalogue/gitignore-generator/copy';

const GROUPS: readonly GitignoreTemplate['group'][] = ['Language', 'Framework', 'Editor', 'System'];

/** Gitignore Generator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('gitignore-generator', copy);
  // In the order ticked, which is the order the sections are written in.
  const [chosen, setChosen] = createSignal<string[]>(['node', 'macos', 'vscode']);
  const [custom, setCustom] = createSignal('');

  const toggle = (id: string, on: boolean) => setChosen((c) => (on ? [...c.filter((x) => x !== id), id] : c.filter((x) => x !== id)));

  function generate(): GeneratedOutput[] {
    const text = combineGitignore(chosen(), custom());
    if (!text) return [];
    return [{ label: '.gitignore', text, filename: '.gitignore', rows: 16 }];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="gitignore-generator" preview={GitignorePreview}>
        {copy.heroNote}
      </ToolHero>
      <GenerateTool
        id="gitignore"
        generate={generate}
        regenerate={false}
        empty="Tick at least one box, or add a line of your own."
        footnote="Built from templates bundled with this page. Nothing is fetched."
      >
        <div class="grid gap-4 sm:grid-cols-2">
          <For each={GROUPS}>
            {(group) => (
              <fieldset>
                <legend class="mb-1 text-sm font-medium">{group}</legend>
                <For each={GITIGNORE_TEMPLATES.filter((t) => t.group === group)}>
                  {(t) => (
                    <label class="flex min-h-9 items-center gap-2 text-sm text-fg">
                      <input
                        type="checkbox"
                        checked={chosen().includes(t.id)}
                        onChange={(e) => toggle(t.id, e.currentTarget.checked)}
                        class="h-4 w-4 accent-[var(--zen-color-primary)]"
                      />
                      {t.label}
                    </label>
                  )}
                </For>
              </fieldset>
            )}
          </For>
        </div>
        <Field id="gitignore-custom" label="Your own lines" hint="One pattern per line, such as secrets/ or *.local.">
          <textarea
            id="gitignore-custom"
            rows={3}
            value={custom()}
            onInput={(e) => setCustom(e.currentTarget.value)}
            spellcheck={false}
            aria-describedby="gitignore-custom-hint"
            class="box-border w-full rounded border border-border bg-bg p-3 font-mono text-sm text-fg"
          />
        </Field>
      </GenerateTool>
      <ToolContent route="gitignore-generator" copy={copy} />
    </main>
  );
}
