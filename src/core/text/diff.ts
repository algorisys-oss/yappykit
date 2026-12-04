/**
 * A text diff: Myers' O(ND) algorithm over lines, then over words inside each
 * changed line. Small enough to own outright, so no dependency.
 */

type Step = 'same' | 'del' | 'add';

/**
 * The shortest edit script from a to b. Gives up after maxEdits differences
 * and returns null, because the trace it keeps grows with the square of that
 * number; the caller then falls back to a correct but longer script.
 */
function myers(a: string[], b: string[], maxEdits: number): Step[] | null {
  const n = a.length;
  const m = b.length;
  const max = Math.min(n + m, maxEdits);
  const off = n + m + 1;
  const v = new Int32Array(2 * off + 1);
  const trace: Int32Array[] = [];
  for (let d = 0; d <= max; d++) {
    trace.push(v.slice(off - d, off + d + 1));
    for (let k = -d; k <= d; k += 2) {
      let x = k === -d || (k !== d && v[off + k - 1]! < v[off + k + 1]!) ? v[off + k + 1]! : v[off + k - 1]! + 1;
      let y = x - k;
      while (x < n && y < m && a[x] === b[y]) {
        x++;
        y++;
      }
      v[off + k] = x;
      if (x >= n && y >= m) return backtrack(trace, n, m);
    }
  }
  return null;
}

function backtrack(trace: Int32Array[], n: number, m: number): Step[] {
  const out: Step[] = [];
  let x = n;
  let y = m;
  for (let d = trace.length - 1; d >= 0; d--) {
    const row = trace[d]!;
    const at = (k: number) => row[k + d]!;
    const k = x - y;
    const prevK = k === -d || (k !== d && at(k - 1) < at(k + 1)) ? k + 1 : k - 1;
    const prevX = d === 0 ? 0 : at(prevK);
    const prevY = prevX - prevK;
    while (x > prevX && y > prevY) {
      out.push('same');
      x--;
      y--;
    }
    if (d > 0) out.push(x === prevX ? 'add' : 'del');
    x = prevX;
    y = prevY;
  }
  return out.reverse();
}

function editScript(a: string[], b: string[], maxEdits = 2000): Step[] {
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start++;
  let endA = a.length;
  let endB = b.length;
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) {
    endA--;
    endB--;
  }
  const midA = a.slice(start, endA);
  const midB = b.slice(start, endB);
  const middle = myers(midA, midB, maxEdits) ?? [
    ...midA.map((): Step => 'del'),
    ...midB.map((): Step => 'add'),
  ];
  return [
    ...Array.from({ length: start }, (): Step => 'same'),
    ...middle,
    ...Array.from({ length: a.length - endA }, (): Step => 'same'),
  ];
}

export interface SeqOp<T> {
  type: Step;
  value: T;
}

export function diffSequence(a: string[], b: string[], opts: { maxEdits?: number } = {}): SeqOp<string>[] {
  let i = 0;
  let j = 0;
  return editScript(a, b, opts.maxEdits).map((type) =>
    type === 'add' ? { type, value: b[j++]! } : type === 'del' ? { type, value: a[i++]! } : (j++, { type, value: a[i++]! }),
  );
}

export interface WordPart {
  text: string;
  changed: boolean;
}

export interface DiffLine {
  type: Step;
  text: string;
  oldLine?: number;
  newLine?: number;
  /** For a changed line paired with its counterpart: which words changed. */
  parts?: WordPart[];
}

export interface DiffOptions {
  ignoreWhitespace?: boolean;
  ignoreCase?: boolean;
}

const toLines = (s: string) => {
  const lines = s.split(/\r\n|\n|\r/);
  if (lines.length > 1 && lines[lines.length - 1] === '') lines.pop();
  return s === '' ? [] : lines;
};

const tokens = (s: string) => s.match(/\s+|[\p{L}\p{N}_]+|[^\s\p{L}\p{N}_]/gu) ?? [];

function wordParts(a: string, b: string): [WordPart[], WordPart[]] {
  const ta = tokens(a);
  const tb = tokens(b);
  const left: WordPart[] = [];
  const right: WordPart[] = [];
  const push = (into: WordPart[], text: string, changed: boolean) => {
    const last = into[into.length - 1];
    if (last && last.changed === changed) last.text += text;
    else into.push({ text, changed });
  };
  let i = 0;
  let j = 0;
  for (const step of editScript(ta, tb)) {
    if (step === 'same') {
      push(left, ta[i++]!, false);
      push(right, tb[j++]!, false);
    } else if (step === 'del') push(left, ta[i++]!, true);
    else push(right, tb[j++]!, true);
  }
  return [left, right];
}

export function diffLines(oldText: string, newText: string, opts: DiffOptions = {}): DiffLine[] {
  const a = toLines(oldText);
  const b = toLines(newText);
  const key = (s: string) => {
    let k = opts.ignoreWhitespace ? s.trim().replace(/\s+/g, ' ') : s;
    if (opts.ignoreCase) k = k.toLowerCase();
    return k;
  };
  const out: DiffLine[] = [];
  let i = 0;
  let j = 0;
  for (const type of editScript(a.map(key), b.map(key))) {
    if (type === 'same') out.push({ type, text: a[i]!, oldLine: ++i, newLine: ++j });
    else if (type === 'del') out.push({ type, text: a[i]!, oldLine: ++i });
    else out.push({ type, text: b[j]!, newLine: ++j });
  }
  // Pair each run of removed lines with the run of added lines after it, so a
  // line that was edited, not replaced, shows the words that changed.
  for (let k = 0; k < out.length; ) {
    if (out[k]!.type !== 'del') {
      k++;
      continue;
    }
    let dEnd = k;
    while (dEnd < out.length && out[dEnd]!.type === 'del') dEnd++;
    let aEnd = dEnd;
    while (aEnd < out.length && out[aEnd]!.type === 'add') aEnd++;
    const pairs = Math.min(dEnd - k, aEnd - dEnd);
    for (let p = 0; p < pairs; p++) {
      const [l, r] = wordParts(out[k + p]!.text, out[dEnd + p]!.text);
      out[k + p]!.parts = l;
      out[dEnd + p]!.parts = r;
    }
    k = aEnd;
  }
  return out;
}

export function diffStats(lines: DiffLine[]): { added: number; removed: number; same: number } {
  const s = { added: 0, removed: 0, same: 0 };
  for (const l of lines) {
    if (l.type === 'add') s.added++;
    else if (l.type === 'del') s.removed++;
    else s.same++;
  }
  return s;
}

/** The diff as plain text, one line each: " " kept, "-" removed, "+" added. */
export function unifiedDiff(lines: DiffLine[]): string {
  return lines.map((l) => (l.type === 'same' ? ' ' : l.type === 'del' ? '-' : '+') + l.text).join('\n');
}
