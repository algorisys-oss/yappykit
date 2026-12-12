/**
 * Who does not follow you back, from Instagram's "Download your information"
 * (JSON or HTML), with no login and no third-party app.
 *
 * The lists are connections/followers_and_following/followers_1.json (more
 * pages as followers_2.json ...) and following.json. Instagram has changed
 * the entry shape: older files put the username in string_list_data[].value,
 * newer ones in the entry's title with an /_u/ link, so all three places are read.
 */
import { baseName, type NamedText } from './stats';

export interface Account { username: string; href: string; since: number | null }

export interface InstagramReport {
  followers: number;
  following: number;
  mutual: number;
  /** You follow them; they do not follow you. Most recently followed first. */
  notFollowingBack: Account[];
  /** They follow you; you do not follow them. */
  fans: Account[];
}

interface Entry { title?: string; string_list_data?: { href?: string; value?: string; timestamp?: number }[] }

const fromHref = (href: string) => /instagram\.com\/(?:_u\/)?([A-Za-z0-9._]+)/.exec(href)?.[1] ?? '';

export function usernameOf(e: Entry): string {
  const d = e.string_list_data?.[0];
  return (d?.value || e.title || fromHref(d?.href ?? '')).trim();
}

function accountsFromJson(text: string): Account[] {
  const raw: unknown = JSON.parse(text);
  const list: Entry[] = Array.isArray(raw) ? raw : (Object.values(raw as object).find(Array.isArray) as Entry[] | undefined) ?? [];
  return list
    .map((e) => ({ username: usernameOf(e), href: e.string_list_data?.[0]?.href ?? '', since: e.string_list_data?.[0]?.timestamp ?? null }))
    .filter((a) => a.username);
}

function accountsFromHtml(text: string): Account[] {
  return [...text.matchAll(/href="(https:\/\/www\.instagram\.com\/[^"]+)"/g)].map((m) => ({ username: fromHref(m[1]!), href: m[1]!, since: null })).filter((a) => a.username);
}

const read = (f: NamedText) => (/\.json$/i.test(f.name) ? accountsFromJson(f.text) : accountsFromHtml(f.text));
const profile = (a: Account): Account => ({ ...a, href: `https://www.instagram.com/${a.username}/` });

export function instagramReport(files: readonly NamedText[]): InstagramReport {
  const followerFiles = files.filter((f) => /^followers(_\d+)?\.(json|html)$/i.test(baseName(f.name)));
  const followingFiles = files.filter((f) => /^following\.(json|html)$/i.test(baseName(f.name)));
  if (!followerFiles.length || !followingFiles.length) {
    throw new Error(`This needs both lists: followers_1 and following, in connections/followers_and_following. ${followerFiles.length ? 'following was not found.' : 'followers_1 was not found.'} Dropping the whole ZIP from Instagram works too.`);
  }
  const followers = new Map(followerFiles.flatMap(read).map((a) => [a.username.toLowerCase(), a]));
  const following = new Map(followingFiles.flatMap(read).map((a) => [a.username.toLowerCase(), a]));
  const notFollowingBack = [...following].filter(([k]) => !followers.has(k)).map(([, a]) => profile(a))
    .sort((a, b) => (b.since ?? 0) - (a.since ?? 0) || a.username.localeCompare(b.username));
  const fans = [...followers].filter(([k]) => !following.has(k)).map(([, a]) => profile(a)).sort((a, b) => a.username.localeCompare(b.username));
  return { followers: followers.size, following: following.size, mutual: following.size - notFollowingBack.length, notFollowingBack, fans };
}
