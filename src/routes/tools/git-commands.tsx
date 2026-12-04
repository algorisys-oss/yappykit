import { useSearchParams } from '@solidjs/router';
import ToolHero from '../../components/ToolHero';
import ReferenceTool from '../../components/ReferenceTool';
import { GitCommandsPreview } from '../tool-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { GIT_COMMANDS } from '@core/reference/git-commands';
import copy from '../../catalogue/git-commands/copy';

/** Git Commands (English only; see src/catalogue). ?q= prefills the search. */
export default function Tool() {
  useSeo('git-commands', copy);
  const [params] = useSearchParams();
  const q = typeof params.q === 'string' ? params.q : '';

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="git-commands" preview={GitCommandsPreview}>
        {copy.heroNote}
      </ToolHero>
      <ReferenceTool
        id="git-commands"
        entries={GIT_COMMANDS}
        searchLabel="Search commands"
        placeholder="What you want to do, such as undo commit or stash"
        initialQuery={q}
      />
      <ToolContent route="git-commands" copy={copy} />
    </main>
  );
}
