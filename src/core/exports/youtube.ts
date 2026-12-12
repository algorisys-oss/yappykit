/**
 * YouTube watch stats from Google Takeout's watch-history, as JSON (chosen
 * under "Multiple formats") or the default HTML.
 *
 * Ads are recorded as watches with the detail "From Google Ads" and are left
 * out. A video that has since been deleted keeps only its link as a title,
 * and is counted as removed. The title prefix "Watched " is English; exports
 * in other languages keep their own word in front of the title.
 */
import { addTime, baseName, top, yearOf, type NamedText } from './stats';

interface Watch { at: number | null; title: string; url: string; channel: string | null }

export interface YoutubeSummary {
  watches: number;
  ads: number;
  removed: number;
  channels: number;
  topChannels: { name: string; count: number }[];
  topVideos: { name: string; title: string; channel: string | null; url: string; count: number }[];
  hours: number[];
  weekdays: number[];
  first: number | null;
  last: number | null;
}

export interface YoutubeReport {
  years: number[];
  /** Watches whose time could not be read: counted in "all", not in any year. */
  undated: number;
  summaries: Record<string, YoutubeSummary>;
}

const strip = (t: string) => t.replace(/^Watched\s+/, '');
const isRemoved = (w: Watch) => /^https?:\/\//.test(w.title);

const ENTITY: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", apos: "'", nbsp: ' ' };
const decode = (s: string) => s.replace(/&(#\d+|#x[0-9a-f]+|[a-z]+);/gi, (m, e: string) =>
  ENTITY[e] ?? (e.startsWith('#x') ? String.fromCodePoint(parseInt(e.slice(2), 16)) : e.startsWith('#') ? String.fromCodePoint(Number(e.slice(1))) : m));

function fromJson(text: string): { watches: Watch[]; ads: number } {
  const rows: unknown = JSON.parse(text);
  if (!Array.isArray(rows)) return { watches: [], ads: 0 };
  let ads = 0;
  const watches: Watch[] = [];
  for (const r of rows as Record<string, unknown>[]) {
    if (typeof r.titleUrl !== 'string' || typeof r.title !== 'string') continue;
    if (Array.isArray(r.details) && r.details.some((d: { name?: string }) => /Google Ads/i.test(d?.name ?? ''))) { ads++; continue; }
    const at = typeof r.time === 'string' ? Date.parse(r.time) : NaN;
    const sub = Array.isArray(r.subtitles) ? (r.subtitles[0] as { name?: string } | undefined) : undefined;
    watches.push({ at: Number.isFinite(at) ? at : null, title: strip(r.title), url: r.titleUrl, channel: sub?.name ?? null });
  }
  return { watches, ads };
}

const CELL = /<div class="content-cell[^"]*mdl-typography--body-1">([\s\S]*?)<\/div>/g;
const LINK = /<a href="([^"]+)">([\s\S]*?)<\/a>/g;

function fromHtml(text: string): { watches: Watch[]; ads: number } {
  let ads = 0;
  const watches: Watch[] = [];
  for (const m of text.matchAll(CELL)) {
    const body = m[1]!;
    const links = [...body.matchAll(LINK)];
    if (!links.length || !/watch\?v=|shorts\//.test(links[0]![1]!)) continue;
    if (/Google Ads/i.test(body)) { ads++; continue; }
    const parts = body.split('<br>').map((p) => decode(p.replace(/<[^>]+>/g, '')).replace(/[  ]/g, ' ').trim()).filter(Boolean);
    const when = parts.at(-1)!.replace(/\s+[A-Z]{2,5}$/, '');
    const at = Date.parse(when);
    watches.push({ at: Number.isFinite(at) ? at : null, title: strip(decode(links[0]![2]!).trim()), url: decode(links[0]![1]!), channel: links[1] ? decode(links[1][2]!).trim() : null });
  }
  return { watches, ads };
}

function summarise(watches: readonly Watch[], ads: number): YoutubeSummary {
  const channels = new Map<string, { name: string; count: number }>();
  const videos = new Map<string, { name: string; title: string; channel: string | null; url: string; count: number }>();
  const hours = Array<number>(24).fill(0), weekdays = Array<number>(7).fill(0);
  let removed = 0, first: number | null = null, last: number | null = null;
  for (const w of watches) {
    if (w.at !== null) {
      addTime(hours, weekdays, w.at, 1);
      first = first === null ? w.at : Math.min(first, w.at);
      last = last === null ? w.at : Math.max(last, w.at);
    }
    if (isRemoved(w)) { removed++; continue; }
    if (w.channel) {
      const c = channels.get(w.channel) ?? { name: w.channel, count: 0 };
      c.count++;
      channels.set(w.channel, c);
    }
    const v = videos.get(w.url) ?? { name: w.title, title: w.title, channel: w.channel, url: w.url, count: 0 };
    v.count++;
    videos.set(w.url, v);
  }
  return {
    watches: watches.length, ads, removed, channels: channels.size,
    topChannels: top(channels.values(), 10, (c) => c.count),
    topVideos: top(videos.values(), 10, (v) => v.count),
    hours, weekdays, first, last,
  };
}

export function youtubeReport(files: readonly NamedText[]): YoutubeReport {
  const history = files.filter((f) => /watch-history\.(json|html)$/i.test(baseName(f.name)));
  if (history.length === 0) throw new Error('No watch history in these files. In Google Takeout it is YouTube and YouTube Music, history, watch-history.json or watch-history.html. Or drop the whole Takeout ZIP.');
  let ads = 0;
  const watches: Watch[] = [];
  for (const f of history) {
    const r = /\.json$/i.test(f.name) ? fromJson(f.text) : fromHtml(f.text);
    ads += r.ads;
    watches.push(...r.watches);
  }
  if (watches.length === 0) throw new Error('This watch history has no videos in it.');
  const years = [...new Set(watches.filter((w) => w.at !== null).map((w) => yearOf(w.at!)))].sort((a, b) => b - a);
  const summaries: Record<string, YoutubeSummary> = { all: summarise(watches, ads) };
  for (const y of years) summaries[String(y)] = summarise(watches.filter((w) => w.at !== null && yearOf(w.at) === y), 0);
  return { years, undated: watches.filter((w) => w.at === null).length, summaries };
}
