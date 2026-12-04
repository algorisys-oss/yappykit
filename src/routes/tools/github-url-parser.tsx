import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcRow, type CalcSection } from '../../components/CalcTool';
import { Preview } from '../previews/github-url-parser';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { githubLinks, parseGitHubUrl, type GitHubKind } from '@core/url/github';
import copy from '../../catalogue/github-url-parser/copy';

const KIND: Record<GitHubKind, string> = {
  repo: 'Repository home page or clone address',
  tree: 'Folder view',
  blob: 'File view',
  raw: 'Raw file',
  blame: 'Blame view',
  commit: 'Commit',
  pull: 'Pull request',
  issue: 'Issue',
  release: 'Release',
  other: 'Another repository page',
};

/** GitHub URL Parser (English only; see src/catalogue). */
export default function Tool() {
  useSeo('github-url-parser', copy);
  const [input, setInput] = createSignal('');

  function compute(): CalcSection[] | null {
    if (input().trim() === '') return null;
    const a = parseGitHubUrl(input());
    const rows: CalcRow[] = [
      { label: 'Owner', value: a.owner },
      { label: 'Repository', value: a.repo },
      { label: 'Page', value: KIND[a.kind] },
    ];
    if (a.ref) {
      rows.push({
        label: a.kind === 'commit' ? 'Commit' : a.kind === 'release' ? 'Tag' : 'Branch, tag or commit',
        value: a.ref,
        hint: a.refGuessed
          ? 'Read as the first segment after the repository. A branch name with a slash, such as feature/login, cannot be told apart from a folder in the address, so check it.'
          : undefined,
      });
    }
    if (a.path !== undefined && a.ref) rows.push({ label: 'Path', value: a.path || '(the repository root)' });
    if (a.lines) rows.push({ label: 'Lines', value: a.lines.start === a.lines.end ? `${a.lines.start}` : `${a.lines.start} to ${a.lines.end}` });
    if (a.number !== undefined) rows.push({ label: a.kind === 'pull' ? 'Pull request' : 'Issue', value: `#${a.number}` });

    return [
      { title: 'What the address says', rows },
      {
        title: 'Other addresses for the same thing',
        rows: githubLinks(a).map((l) => ({ label: l.label, value: l.url })),
        note: 'Built from the address alone. Nothing is fetched, so a private repository or a deleted branch looks the same as a real one.',
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="github-url-parser" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="github-url-parser" compute={compute} empty="Paste a GitHub address to take it apart.">
        <CalcField
          id="github-url-input"
          label="GitHub URL"
          value={input()}
          onInput={setInput}
          inputMode="url"
          placeholder="https://github.com/owner/repo/blob/main/src/app.ts#L10-L20"
          hint="A file, folder, raw, commit or pull request address, or a git@github.com: clone address."
        />
      </CalcTool>
      <ToolContent route="github-url-parser" copy={copy} />
    </main>
  );
}
