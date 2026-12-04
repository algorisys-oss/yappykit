/**
 * Running a regular expression the way JavaScript itself does, for the regex
 * tester. Pure, so it runs the same in a unit test and inside the worker the
 * page uses: a pattern that backtracks for minutes must freeze a worker that
 * can be thrown away, never the tab.
 */

export const MAX_MATCHES = 1000;
/** Counting stops here too, so a match-everything pattern over a large text still answers. */
const MAX_COUNT = 1_000_000;

export type RegexMode = 'match' | 'replace' | 'split' | 'extract';

export interface RegexRequest {
  pattern: string;
  flags: string;
  text: string;
  mode: RegexMode;
  replacement?: string;
  /** For extract: 0 for the whole match, a group number, or a group name. */
  group?: number | string;
}

export interface RegexMatch {
  index: number;
  end: number;
  text: string;
  groups: (string | undefined)[];
  named: Record<string, string | undefined> | null;
}

export type RegexResult =
  | {
      ok: true;
      matches: RegexMatch[];
      /** All matches, past the listed ones, up to a million. */
      count: number;
      truncated: boolean;
      groupNames: string[];
      groupCount: number;
      output?: string;
      parts?: string[];
    }
  | { ok: false; error: string };

function advance(text: string, i: number, unicode: boolean): number {
  if (unicode) {
    const cp = text.codePointAt(i);
    if (cp !== undefined && cp > 0xffff) return i + 2;
  }
  return i + 1;
}

/** Every match of `re`, as exec() finds them, calling `visit` until it returns false. */
function eachMatch(re: RegExp, text: string, visit: (m: RegExpExecArray) => boolean): void {
  const unicode = re.unicode || re.unicodeSets;
  if (!re.global) {
    re.lastIndex = 0;
    const m = re.exec(text);
    if (m) visit(m);
    return;
  }
  re.lastIndex = 0;
  for (;;) {
    const m = re.exec(text);
    if (!m) return;
    if (!visit(m)) return;
    if (m[0] === '') re.lastIndex = advance(text, re.lastIndex, unicode);
  }
}

function groupNamesOf(pattern: string): string[] {
  const names: string[] = [];
  for (const m of pattern.matchAll(/\(\?<([A-Za-z_$][\w$]*)>/g)) names.push(m[1]!);
  return names;
}

export function runRegex(req: RegexRequest): RegexResult {
  if (/[^dgimsuvy]/.test(req.flags)) {
    return { ok: false, error: `Invalid flags: JavaScript regular expressions accept only d, g, i, m, s, u, v and y.` };
  }
  let re: RegExp;
  try {
    re = new RegExp(req.pattern, req.flags);
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
  const groupCount = new RegExp(`${req.pattern}|`, req.flags.replace(/[gy]/g, '')).exec('')!.length - 1;
  const groupNames = groupNamesOf(req.pattern);

  const matches: RegexMatch[] = [];
  let count = 0;
  eachMatch(re, req.text, (m) => {
    count++;
    if (matches.length < MAX_MATCHES) {
      matches.push({
        index: m.index,
        end: m.index + m[0].length,
        text: m[0],
        groups: m.slice(1),
        named: m.groups ? { ...m.groups } : null,
      });
    }
    return count < MAX_COUNT;
  });

  const base = { ok: true as const, matches, count, truncated: count > matches.length, groupNames, groupCount };

  if (req.mode === 'replace') {
    return { ...base, output: req.text.replace(re, req.replacement ?? '') };
  }
  if (req.mode === 'split') {
    return { ...base, parts: req.text.split(re) };
  }
  if (req.mode === 'extract') {
    const all = re.global ? re : new RegExp(req.pattern, req.flags + 'g');
    const group = req.group ?? 0;
    const lines: string[] = [];
    eachMatch(all, req.text, (m) => {
      const v = typeof group === 'string' ? m.groups?.[group] : m[group];
      if (v !== undefined) lines.push(v);
      return lines.length < MAX_COUNT;
    });
    return { ...base, output: lines.join('\n') };
  }
  return base;
}

export interface Segment {
  text: string;
  /** Index into the matches, or -1 for text between matches. */
  match: number;
}

export function highlightSegments(text: string, matches: readonly { index: number; end: number }[]): Segment[] {
  const out: Segment[] = [];
  let at = 0;
  matches.forEach((m, i) => {
    if (m.end === m.index) return;
    if (m.index > at) out.push({ text: text.slice(at, m.index), match: -1 });
    out.push({ text: text.slice(m.index, m.end), match: i });
    at = m.end;
  });
  if (at < text.length) out.push({ text: text.slice(at), match: -1 });
  return out;
}
