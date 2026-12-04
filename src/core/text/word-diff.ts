/**
 * A word-by-word diff of running text, for prose where line breaks mean little
 * (a paragraph re-wrapped is still the same paragraph). The algorithm is the
 * shared one in ./diff; this only cuts text into words and joins the result.
 */
import { diffSequence } from './diff';

export interface WordChunk {
  type: 'same' | 'del' | 'add';
  text: string;
}

const TOKEN = /\s+|[\p{L}\p{M}\p{N}_]+(?:['’][\p{L}\p{M}\p{N}_]+)*|[^\s\p{L}\p{M}\p{N}_]/gu;

export function diffWords(oldText: string, newText: string, opts: { ignoreCase?: boolean } = {}): WordChunk[] {
  const a = oldText.match(TOKEN) ?? [];
  const b = newText.match(TOKEN) ?? [];
  const key = (t: string) => (opts.ignoreCase ? t.toLowerCase() : t);
  const ka = a.map(key);
  const kb = b.map(key);
  const out: WordChunk[] = [];
  let i = 0;
  let j = 0;
  const push = (type: WordChunk['type'], text: string) => {
    const last = out[out.length - 1];
    if (last && last.type === type) last.text += text;
    else out.push({ type, text });
  };
  for (const op of diffSequence(ka, kb)) {
    if (op.type === 'same') {
      // Show the new text's spelling for a match that ignored case.
      push('same', b[j]!);
      i++;
      j++;
    } else if (op.type === 'del') push('del', a[i++]!);
    else push('add', b[j++]!);
  }
  return mergeSpaces(out);
}

/**
 * A lone space kept between two changes reads as noise ("quick" "slow" " "
 * "brown" "red"): fold it into both sides so the change reads as one phrase.
 */
function mergeSpaces(chunks: WordChunk[]): WordChunk[] {
  const out: WordChunk[] = [];
  for (let k = 0; k < chunks.length; k++) {
    const c = chunks[k]!;
    const prev = out[out.length - 1];
    const next = chunks[k + 1];
    if (c.type === 'same' && /^\s+$/.test(c.text) && prev && prev.type !== 'same' && next && next.type !== 'same') {
      // Re-attach the space to the del and add runs on either side of it.
      const delBefore = out.findLast((x) => x.type === 'del');
      const addBefore = out.findLast((x) => x.type === 'add');
      const lastSame = out.findLastIndex((x) => x.type === 'same');
      const tailStart = lastSame + 1;
      if (delBefore && out.indexOf(delBefore) >= tailStart) delBefore.text += c.text;
      if (addBefore && out.indexOf(addBefore) >= tailStart) addBefore.text += c.text;
      continue;
    }
    if (prev && prev.type === c.type) prev.text += c.text;
    else if (prev && prev.type === 'add' && c.type === 'del') {
      // Keep removed-before-added order within one changed stretch.
      const tailStart = out.findLastIndex((x) => x.type === 'same') + 1;
      const del = out.slice(tailStart).find((x) => x.type === 'del');
      if (del) del.text += c.text;
      else out.splice(tailStart, 0, { ...c });
    } else out.push({ ...c });
  }
  return out;
}

export function wordDiffStats(chunks: WordChunk[]): { added: number; removed: number } {
  const n = (t: string) => (t.match(/[\p{L}\p{M}\p{N}_]+/gu) ?? []).length;
  let added = 0;
  let removed = 0;
  for (const c of chunks) {
    if (c.type === 'add') added += n(c.text);
    if (c.type === 'del') removed += n(c.text);
  }
  return { added, removed };
}
