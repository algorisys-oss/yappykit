/**
 * "Your hand": the tools a visitor starred, and the ones they opened last.
 *
 * Kept in this browser's localStorage and nowhere else, as tool keys only:
 * never a file, a file name, or anything typed into a tool. Unknown keys (a
 * tool that was renamed or removed) are dropped on read rather than shown as
 * broken cards.
 */
import { createSignal } from 'solid-js';
import { isTool, type AnyToolKey } from '../i18n/routes';

const STARS = 'yk-starred';
const RECENT = 'yk-recent';
export const RECENT_LIMIT = 6;

/** Parse a stored list, keeping only real tools, each once. */
export function parseKeys(raw: string | null): AnyToolKey[] {
  let list: unknown;
  try {
    list = JSON.parse(raw ?? '[]');
  } catch {
    return [];
  }
  if (!Array.isArray(list)) return [];
  const out: AnyToolKey[] = [];
  for (const k of list) if (typeof k === 'string' && isTool(k) && !out.includes(k)) out.push(k);
  return out;
}

/** Most recent first, capped, without duplicates. */
export function pushRecent(list: readonly AnyToolKey[], key: AnyToolKey): AnyToolKey[] {
  return [key, ...list.filter((k) => k !== key)].slice(0, RECENT_LIMIT);
}

function read(name: string): AnyToolKey[] {
  try {
    return parseKeys(localStorage.getItem(name));
  } catch {
    return []; // storage blocked: the hand simply starts empty
  }
}
function write(name: string, list: readonly AnyToolKey[]): void {
  try {
    localStorage.setItem(name, JSON.stringify(list));
  } catch {
    /* storage blocked or full: the hand lasts for this visit only */
  }
}

const browser = typeof window !== 'undefined';
const [starred, setStarred] = createSignal<AnyToolKey[]>(browser ? read(STARS) : []);
const [recent, setRecent] = createSignal<AnyToolKey[]>(browser ? read(RECENT) : []);

export { starred, recent };

export function isStarred(key: AnyToolKey): boolean {
  return starred().includes(key);
}

export function toggleStar(key: AnyToolKey): void {
  const next = isStarred(key) ? starred().filter((k) => k !== key) : [...starred(), key];
  setStarred(next);
  write(STARS, next);
}

export function noteVisit(key: AnyToolKey): void {
  const next = pushRecent(recent(), key);
  setRecent(next);
  write(RECENT, next);
}
