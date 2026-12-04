/**
 * A GitHub address taken apart into owner, repository, ref, path and lines,
 * and the other addresses for the same thing: the raw file, the file view,
 * clone URLs and a ZIP.
 *
 * One ambiguity cannot be resolved from the address alone. In
 * /blob/feature/login/a.md the branch may be "feature" or "feature/login",
 * because branch names may contain slashes and GitHub only knows which by
 * looking the branch up. The parser takes the first segment, as GitHub's own
 * short links do, and marks the result `refGuessed` so the page can say so.
 * The refs/heads/ form of a raw address only moves the same doubt along.
 */

export type GitHubKind = 'repo' | 'tree' | 'blob' | 'raw' | 'blame' | 'commit' | 'pull' | 'issue' | 'release' | 'other';

export interface GitHubAddress {
  owner: string;
  repo: string;
  kind: GitHubKind;
  /** Branch, tag or commit. */
  ref?: string;
  /** Path inside the repository, percent-decoded. Empty for the root. */
  path?: string;
  lines?: { start: number; end: number };
  /** Pull request or issue number. */
  number?: number;
  /** The ref was taken as the first segment, so a branch with a slash may be cut short. */
  refGuessed?: boolean;
}

export interface GitHubLink {
  label: string;
  url: string;
}

const OWNER = /^[A-Za-z0-9](?:[A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38}$/;
const REPO = /^[A-Za-z0-9._-]+$/;

function fail(message: string): never {
  throw new Error(message);
}

function decode(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

function linesOf(hash: string): GitHubAddress['lines'] {
  const m = /^#L(\d+)(?:C\d+)?(?:-L(\d+)(?:C\d+)?)?$/.exec(hash);
  if (!m) return undefined;
  const start = Number(m[1]);
  return { start, end: m[2] ? Number(m[2]) : start };
}

/** ref and path from the segments after /blob/, /tree/ or a raw address's repo. */
function refAndPath(rest: string[]): { ref: string; path: string; refGuessed: boolean } {
  // refs/heads/main/a.md names the branch main; the prefix is not part of the ref.
  if (rest[0] === 'refs' && (rest[1] === 'heads' || rest[1] === 'tags') && rest.length >= 3) rest = rest.slice(2);
  const path = rest.slice(1).join('/');
  return { ref: rest[0] ?? '', path, refGuessed: path !== '' };
}

export function parseGitHubUrl(input: string): GitHubAddress {
  let text = input.trim();
  if (!text) fail('Paste a GitHub address.');

  const ssh = /^(?:ssh:\/\/)?git@github\.com[:/]([^/]+)\/([^/]+?)\/?$/i.exec(text);
  if (ssh) return check({ owner: ssh[1]!, repo: ssh[2]!.replace(/\.git$/i, ''), kind: 'repo' });

  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(text)) text = `https://${text}`;
  let url: URL;
  try {
    url = new URL(text);
  } catch {
    fail('This is not a web address. Paste the address from the browser bar, or a git@github.com: clone address.');
  }
  const host = url.hostname.toLowerCase().replace(/^www\./, '');
  if (host === 'gist.github.com') fail('This is a Gist address. Gists are not repositories, so they have no owner, branch and path to take apart.');
  const raw = host === 'raw.githubusercontent.com';
  if (host !== 'github.com' && !raw) fail(`This is not a GitHub address: the host is ${url.hostname}.`);

  const segs = url.pathname.split('/').filter(Boolean).map(decode);
  if (segs.length < 2) fail('A GitHub address needs an owner and a repository, as in github.com/owner/repo.');
  const owner = segs[0]!;
  const repo = segs[1]!.replace(/\.git$/i, '');
  const rest = segs.slice(2);

  if (raw) {
    if (rest.length < 2) fail('A raw address needs a branch and a file path after the repository.');
    return check({ owner, repo, kind: 'raw', ...refAndPath(rest) });
  }

  const [section, ...after] = rest;
  const lines = linesOf(url.hash);
  switch (section) {
    case undefined:
      return check({ owner, repo, kind: 'repo' });
    case 'blob':
    case 'tree':
    case 'raw':
    case 'blame':
      if (!after.length) return check({ owner, repo, kind: section });
      return check({ owner, repo, kind: section, ...refAndPath(after), ...(lines ? { lines } : {}) });
    case 'commit':
      return check({ owner, repo, kind: 'commit', ref: after[0] ?? '', refGuessed: false });
    case 'pull':
    case 'issues': {
      const number = Number(after[0]);
      const kind = section === 'pull' ? 'pull' : 'issue';
      return check({ owner, repo, kind, ...(Number.isInteger(number) && number > 0 ? { number } : {}) });
    }
    case 'releases':
      if (after[0] === 'tag' && after[1]) return check({ owner, repo, kind: 'release', ref: after.slice(1).join('/'), refGuessed: false });
      return check({ owner, repo, kind: 'release' });
    default:
      return check({ owner, repo, kind: 'other' });
  }
}

function check(a: GitHubAddress): GitHubAddress {
  if (!OWNER.test(a.owner)) {
    fail(`"${a.owner}" cannot be a GitHub owner: names use letters, digits and single hyphens, up to 39 characters, and cannot start or end with a hyphen.`);
  }
  if (!REPO.test(a.repo)) fail(`"${a.repo}" cannot be a GitHub repository name: names use letters, digits, dots, hyphens and underscores.`);
  return a;
}

const enc = (path: string) => path.split('/').map(encodeURIComponent).join('/');

export function githubLinks(a: GitHubAddress): GitHubLink[] {
  const base = `https://github.com/${a.owner}/${a.repo}`;
  const links: GitHubLink[] = [{ label: 'Repository', url: base }];
  const ref = a.ref ? enc(a.ref) : '';
  const hasFile = ref && a.path && (a.kind === 'blob' || a.kind === 'raw' || a.kind === 'blame');
  if (hasFile) {
    const hash = a.lines ? (a.lines.end !== a.lines.start ? `#L${a.lines.start}-L${a.lines.end}` : `#L${a.lines.start}`) : '';
    links.push({ label: 'File on GitHub', url: `${base}/blob/${ref}/${enc(a.path!)}${hash}` });
    links.push({ label: 'Raw file', url: `https://raw.githubusercontent.com/${a.owner}/${a.repo}/${ref}/${enc(a.path!)}` });
  } else if (ref && a.kind === 'tree') {
    links.push({ label: 'Folder on GitHub', url: `${base}/tree/${ref}${a.path ? `/${enc(a.path)}` : ''}` });
  } else if (ref && a.kind === 'commit') {
    links.push({ label: 'Commit', url: `${base}/commit/${ref}` });
  }
  links.push({ label: 'Clone over HTTPS', url: `${base}.git` });
  links.push({ label: 'Clone over SSH', url: `git@github.com:${a.owner}/${a.repo}.git` });
  if (ref) links.push({ label: 'ZIP of this ref', url: `${base}/archive/${ref}.zip` });
  return links;
}
