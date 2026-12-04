import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcRow, type CalcSection } from '../../components/CalcTool';
import { UrlParserPreview } from '../tool-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseGitHub, parseUrl, type GitHubInfo } from '@core/url/parse';
import copy from '../../catalogue/url-parser/copy';

const NONE = 'None';
const or = (s: string) => (s === '' ? NONE : s);

const LINK_LABELS: Record<keyof GitHubInfo['links'], string> = {
  repository: 'Repository page',
  file: 'File on GitHub',
  raw: 'Raw file',
  cloneHttps: 'Clone with HTTPS',
  cloneSsh: 'Clone with SSH',
  zip: 'Download as ZIP',
  gist: 'Gist page',
};

function githubSection(gh: GitHubInfo): CalcSection {
  const rows: CalcRow[] = [{ label: 'What it is', value: gh.kind }];
  if (gh.owner) rows.push({ label: 'Owner', value: gh.owner });
  if (gh.repo) rows.push({ label: 'Repository', value: gh.repo });
  if (gh.ref) rows.push({ label: 'Branch, tag or commit', value: gh.ref });
  if (gh.path !== undefined && gh.path !== '') rows.push({ label: 'File path', value: gh.path });
  if (gh.number) rows.push({ label: 'Number', value: gh.number });
  if (gh.id) rows.push({ label: 'Gist id', value: gh.id });
  for (const [k, v] of Object.entries(gh.links)) rows.push({ label: LINK_LABELS[k as keyof GitHubInfo['links']], value: v });
  return {
    title: 'GitHub',
    rows,
    note: gh.ref
      ? 'A branch name can contain a slash (feature/login), and a URL cannot show where it ends. This reads the first part after blob or tree as the branch.'
      : undefined,
  };
}

/** URL Parser, with a GitHub section (English only; see src/catalogue). */
export default function Tool() {
  useSeo('url-parser', copy);
  const [input, setInput] = createSignal('https://shop.example.com:8443/en/caf%C3%A9/menu?q=red+shoes&q=blue#reviews');

  function compute(): CalcSection[] | null {
    if (input().trim() === '') return null;
    const r = parseUrl(input());
    const p = r.parts;
    const sections: CalcSection[] = [
      {
        title: 'Parts',
        note: r.assumedScheme ? 'No scheme was typed, so https:// was assumed.' : undefined,
        rows: [
          { label: 'Full URL', value: p.href, hint: 'As the browser normalises it.' },
          { label: 'Scheme', value: p.protocol },
          { label: 'User name', value: or(p.username) },
          { label: 'Password', value: or(p.password) },
          { label: 'Host', value: or(p.host), hint: 'The host name plus the port, if one is written.' },
          { label: 'Host name', value: or(p.hostname) },
          {
            label: 'Port',
            value: p.port || (p.defaultPort ? p.defaultPort : NONE),
            hint: p.port ? undefined : p.defaultPort ? `Not written, so the ${p.protocol.slice(0, -1)} default is used.` : undefined,
          },
          { label: 'Path', value: or(p.pathname) },
          { label: 'Query', value: or(p.search) },
          { label: 'Fragment', value: or(p.hash), hint: 'Stays in the browser: it is never sent to the server.' },
          { label: 'Origin', value: p.origin },
        ],
      },
    ];
    if (r.segments.length > 0) {
      sections.push({
        title: 'Path segments, decoded',
        rows: r.segments.map((s, i) => ({ label: `Segment ${i + 1}`, value: s })),
      });
    }
    if (r.query.length > 0) {
      sections.push({
        title: 'Query parameters, decoded',
        rows: r.query.map((q) => ({
          label: q.key === '' ? '(no name)' : q.key,
          value: q.value,
          hint: [q.repeated ? 'This name appears more than once.' : '', ...q.problems].filter(Boolean).join(' ') || undefined,
        })),
      });
    }
    const gh = parseGitHub(new URL(p.href));
    if (gh) sections.push(githubSection(gh));
    return sections;
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="url-parser" preview={UrlParserPreview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="url-parser" compute={compute} empty="Paste a URL to see its parts.">
        <CalcField
          id="url-parser-input"
          label="URL"
          value={input()}
          onInput={setInput}
          inputMode="url"
          placeholder="https://example.com/path?q=1#top"
          hint="GitHub links also get their owner, repository, branch and download links."
        />
      </CalcTool>
      <ToolContent route="url-parser" copy={copy} />
    </main>
  );
}
