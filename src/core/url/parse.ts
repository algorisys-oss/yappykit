/**
 * A URL taken apart, with the WHATWG URL parser every browser uses, so the
 * parts shown are exactly the parts the browser will act on: hosts lowercased,
 * international names turned into punycode, default ports dropped.
 */
import { parseQuery, type QueryParam } from './query';

export interface UrlParts {
  href: string;
  protocol: string;
  username: string;
  password: string;
  host: string;
  hostname: string;
  /** Empty when the URL uses its scheme's default port. */
  port: string;
  /** The port the scheme uses when none is written, or '' when it has none. */
  defaultPort: string;
  pathname: string;
  search: string;
  hash: string;
  origin: string;
}

export interface ParsedUrl {
  /** No scheme was typed, so https:// was put in front. The page says so. */
  assumedScheme: boolean;
  parts: UrlParts;
  /** The path's segments, percent-decoded. */
  segments: string[];
  query: QueryParam[];
}

const DEFAULT_PORTS: Record<string, string> = { 'http:': '80', 'https:': '443', 'ws:': '80', 'wss:': '443', 'ftp:': '21' };

const hasScheme = (s: string) =>
  /^[a-z][a-z0-9+.-]*:\/\//i.test(s) || /^(mailto|tel|sms|data|urn|about|blob|javascript|magnet|news):/i.test(s);

function decodeOr(raw: string): string {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

export function parseUrl(input: string): ParsedUrl {
  const s = input.trim();
  if (s === '') throw new Error('Paste a URL to see its parts.');
  // "localhost:3000/x" looks like a scheme called "localhost", so only "x://"
  // and the handful of schemes written without slashes count as one.
  const assumedScheme = !hasScheme(s);
  let url: URL;
  try {
    url = new URL(assumedScheme ? `https://${s}` : s);
  } catch {
    throw new Error(`"${s}" is not a valid URL. Look for a space or a stray character in the host name.`);
  }
  return {
    assumedScheme,
    parts: {
      href: url.href,
      protocol: url.protocol,
      username: decodeOr(url.username),
      password: decodeOr(url.password),
      host: url.host,
      hostname: url.hostname,
      port: url.port,
      defaultPort: DEFAULT_PORTS[url.protocol] ?? '',
      pathname: url.pathname,
      search: url.search,
      hash: url.hash,
      origin: url.origin,
    },
    segments: url.pathname.split('/').filter(Boolean).map(decodeOr),
    query: parseQuery(url.search).params,
  };
}

export interface GitHubInfo {
  kind:
    | 'user or organization'
    | 'repository'
    | 'repository page'
    | 'file'
    | 'folder'
    | 'raw file'
    | 'issue'
    | 'pull request'
    | 'commit'
    | 'release'
    | 'gist';
  owner?: string;
  repo?: string;
  /** A branch, tag or commit. */
  ref?: string;
  path?: string;
  /** An issue or pull request number. */
  number?: string;
  /** A gist's id. */
  id?: string;
  links: Partial<Record<'repository' | 'file' | 'raw' | 'cloneHttps' | 'cloneSsh' | 'zip' | 'gist', string>>;
}

/**
 * What a GitHub link points at, and the links people usually want next.
 *
 * A branch name may itself contain "/" (feature/login), and a URL cannot say
 * where the branch ends and the path begins; GitHub itself resolves that
 * against the repository. This reads the first segment as the ref.
 */
export function parseGitHub(url: URL): GitHubInfo | null {
  const host = url.hostname.toLowerCase();
  const seg = url.pathname.split('/').filter(Boolean).map(decodeOr);

  if (host === 'gist.github.com') {
    if (seg.length === 0) return null;
    const [owner, id] = seg.length === 1 ? [undefined, seg[0]!] : [seg[0]!, seg[1]!];
    return {
      kind: 'gist',
      owner,
      id,
      links: {
        gist: `https://gist.github.com/${owner ? `${owner}/` : ''}${id}`,
        cloneHttps: `https://gist.github.com/${id}.git`,
        cloneSsh: `git@gist.github.com:${id}.git`,
      },
    };
  }

  const repoLinks = (owner: string, repo: string, ref?: string) => ({
    repository: `https://github.com/${owner}/${repo}`,
    cloneHttps: `https://github.com/${owner}/${repo}.git`,
    cloneSsh: `git@github.com:${owner}/${repo}.git`,
    zip: `https://github.com/${owner}/${repo}/archive/${ref ?? 'HEAD'}.zip`,
  });

  if (host === 'raw.githubusercontent.com') {
    if (seg.length < 4) return null;
    const [owner, repo] = [seg[0]!, seg[1]!];
    // Newer raw links spell the ref out: /refs/heads/main/...
    const long = seg[2] === 'refs' && (seg[3] === 'heads' || seg[3] === 'tags');
    const ref = long ? seg[4] : seg[2];
    const path = seg.slice(long ? 5 : 3).join('/');
    if (!ref) return null;
    return {
      kind: 'raw file',
      owner,
      repo,
      ref,
      path,
      links: { ...repoLinks(owner, repo, ref), file: `https://github.com/${owner}/${repo}/blob/${ref}/${path}`, raw: url.href },
    };
  }

  if (host !== 'github.com' && host !== 'www.github.com') return null;
  if (seg.length === 0) return null;
  if (seg.length === 1) return { kind: 'user or organization', owner: seg[0]!, links: {} };

  const owner = seg[0]!;
  const repo = seg[1]!.replace(/\.git$/, '');
  const [section, a, ...rest] = seg.slice(2);

  if ((section === 'blob' || section === 'tree' || section === 'raw') && a) {
    const path = rest.join('/');
    const links = { ...repoLinks(owner, repo, a), raw: `https://raw.githubusercontent.com/${owner}/${repo}/${a}/${path}` };
    if (section === 'tree') {
      const { raw: _raw, ...folderLinks } = links;
      return { kind: 'folder', owner, repo, ref: a, path, links: folderLinks };
    }
    return { kind: section === 'raw' ? 'raw file' : 'file', owner, repo, ref: a, path, links };
  }
  if (section === 'issues' && a && /^\d+$/.test(a)) return { kind: 'issue', owner, repo, number: a, links: repoLinks(owner, repo) };
  if (section === 'pull' && a && /^\d+$/.test(a))
    return { kind: 'pull request', owner, repo, number: a, links: repoLinks(owner, repo) };
  if (section === 'commit' && a) return { kind: 'commit', owner, repo, ref: a, links: repoLinks(owner, repo, a) };
  if (section === 'releases' && a === 'tag' && rest[0])
    return { kind: 'release', owner, repo, ref: rest[0], links: repoLinks(owner, repo, rest[0]) };

  return { kind: section ? 'repository page' : 'repository', owner, repo, links: repoLinks(owner, repo) };
}
