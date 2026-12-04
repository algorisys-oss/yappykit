/** Git names and messages: branch names git accepts, and Conventional Commits messages. */

const fold = (s: string) => s.normalize('NFKD').replace(/\p{M}+/gu, '');

/** Lower-case ASCII words. Everything git dislikes in a ref (.. ~ ^ : ? * [ \ @{ spaces) is gone. */
function slug(s: string): string[] {
  return fold(s).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
}

export interface BranchOptions {
  /** feature, bugfix, hotfix... Empty for no prefix. */
  type: string;
  /** PROJ-123, #42... Empty for none. */
  ticket: string;
  description: string;
  separator?: '-' | '_';
  lowerTicket?: boolean;
  /** Longest name to produce; the description is cut at a word to fit. Default 60. */
  maxLength?: number;
}

export function branchName(o: BranchOptions): string {
  const sep = o.separator ?? '-';
  const prefix = slug(o.type).join('-');
  let ticket = fold(o.ticket).replace(/[^A-Za-z0-9_-]+/g, '').replace(/^[-_]+|[-_]+$/g, '');
  if (o.lowerTicket) ticket = ticket.toLowerCase();
  const words = slug(o.description);
  if (!ticket && words.length === 0) return '';

  const head = (prefix ? `${prefix}/` : '') + ticket;
  const max = o.maxLength ?? 60;
  let name = head;
  for (const w of words) {
    const next = name && name !== `${prefix}/` ? `${name}${sep}${w}` : `${name}${w}`;
    if (next.length > max && name !== head) break;
    name = next;
  }
  return name;
}

export const COMMIT_TYPES = [
  { value: 'feat', label: 'feat: a new feature' },
  { value: 'fix', label: 'fix: a bug fix' },
  { value: 'docs', label: 'docs: documentation only' },
  { value: 'style', label: 'style: formatting, no code change' },
  { value: 'refactor', label: 'refactor: neither a fix nor a feature' },
  { value: 'perf', label: 'perf: faster or lighter' },
  { value: 'test', label: 'test: adding or fixing tests' },
  { value: 'build', label: 'build: build system or dependencies' },
  { value: 'ci', label: 'ci: CI configuration' },
  { value: 'chore', label: 'chore: anything else' },
  { value: 'revert', label: 'revert: undo an earlier commit' },
] as const;

export interface CommitOptions {
  type: string;
  scope: string;
  description: string;
  body?: string;
  /** Empty for none. Anything here marks the commit breaking. */
  breaking?: string;
  /** Free-form trailer lines, e.g. "Closes #12" or "Signed-off-by: ...". */
  footers?: string;
}

const WIDTH = 72;

function wrap(text: string): string {
  return text
    .split('\n')
    .map((line) => {
      const words = line.split(/ +/);
      const out: string[] = [];
      let cur = '';
      for (const w of words) {
        if (cur && (cur + ' ' + w).length > WIDTH) {
          out.push(cur);
          cur = w;
        } else cur = cur ? `${cur} ${w}` : w;
      }
      out.push(cur);
      return out.join('\n');
    })
    .join('\n');
}

/** Words ending in -ed that are already imperative. */
const NOT_PAST = new Set(['embed', 'need', 'seed', 'feed', 'shred', 'speed', 'proceed', 'exceed', 'succeed', 'shed', 'bleed', 'breed', 'heed', 'weed']);

export function conventionalCommit(o: CommitOptions): { message: string; warnings: string[] } {
  const description = o.description.trim();
  if (!description) return { message: '', warnings: ['Write a short description of the change.'] };
  const breaking = (o.breaking ?? '').trim();
  const scope = o.scope.trim().replace(/[()\s]+/g, '-');
  const header = `${o.type}${scope ? `(${scope})` : ''}${breaking ? '!' : ''}: ${description}`;

  const warnings: string[] = [];
  if (header.length > WIDTH) {
    warnings.push(`The header is ${header.length} characters; keep it to ${WIDTH} or fewer so it is not cut off in git log and on GitHub.`);
  }
  const first = description.split(/\s+/)[0]!.toLowerCase();
  if (/^[a-z]+ed$/.test(first) && !NOT_PAST.has(first)) {
    warnings.push('Most projects write the description in the imperative: "add", not "added".');
  }
  if (/\.$/.test(description)) warnings.push('Leave the full stop off the end of the description.');

  const footer = [breaking ? `BREAKING CHANGE: ${breaking}` : '', ...(o.footers ?? '').split('\n').map((l) => l.trim())]
    .filter(Boolean)
    .join('\n');
  const body = (o.body ?? '').trim();
  const message = [header, body ? wrap(body) : '', footer].filter(Boolean).join('\n\n');
  return { message, warnings };
}
