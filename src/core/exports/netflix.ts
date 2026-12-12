/**
 * Netflix viewing stats from ViewingActivity.csv (Account, Download your
 * personal information; it is in the CONTENT_INTERACTION folder).
 *
 * Trailers, previews and other rows with a Supplemental Video Type are left
 * out: they play by themselves while browsing. Episodes are grouped under
 * their show by the "Show: Season 1: Episode" pattern; a film with a colon in
 * its name, such as "Mission: Impossible", stays whole.
 */
import { parseCsvText } from '../tabular/convert';
import { addTime, top, utcStamp, yearOf, type NamedText } from './stats';

interface View { profile: string; at: number; seconds: number; title: string; show: string; device: string }

export interface NetflixSummary {
  views: number;
  seconds: number;
  shows: number;
  topShows: { name: string; seconds: number; views: number }[];
  devices: { name: string; seconds: number }[];
  hours: number[];
  weekdays: number[];
  first: number;
  last: number;
}

export interface NetflixReport {
  profiles: string[];
  years: number[];
  /** Keyed "profile|year", each part a name or "all". */
  summaries: Record<string, NetflixSummary>;
}

const SERIES = /^(.*?): (?:Season|Series|Limited Series|Part|Volume|Vol\.|Book|Collection|Chapter)(?: [^:]*)?:/i;

export function showOf(title: string): string {
  return SERIES.exec(title)?.[1] ?? title;
}

const seconds = (hms: string) => {
  const [h, m, s] = hms.split(':').map(Number);
  return (h ?? 0) * 3600 + (m ?? 0) * 60 + (s ?? 0);
};

function summarise(views: readonly View[]): NetflixSummary {
  const shows = new Map<string, { name: string; seconds: number; views: number }>();
  const devices = new Map<string, { name: string; seconds: number }>();
  const hours = Array<number>(24).fill(0), weekdays = Array<number>(7).fill(0);
  let total = 0, first = Infinity, last = -Infinity;
  for (const v of views) {
    total += v.seconds;
    first = Math.min(first, v.at);
    last = Math.max(last, v.at);
    addTime(hours, weekdays, v.at, v.seconds);
    const s = shows.get(v.show) ?? { name: v.show, seconds: 0, views: 0 };
    s.seconds += v.seconds; s.views += 1;
    shows.set(v.show, s);
    const d = devices.get(v.device) ?? { name: v.device, seconds: 0 };
    d.seconds += v.seconds;
    devices.set(v.device, d);
  }
  return { views: views.length, seconds: total, shows: shows.size, topShows: top(shows.values(), 10, (s) => s.seconds), devices: top(devices.values(), 5, (d) => d.seconds), hours, weekdays, first, last };
}

export function netflixReport(file: NamedText): NetflixReport {
  const rows = parseCsvText(file.text, ',');
  const head = rows[0]?.map((h) => h.trim()) ?? [];
  const col = (name: string) => head.indexOf(name);
  const [P, S, D, T, X, V] = ['Profile Name', 'Start Time', 'Duration', 'Title', 'Supplemental Video Type', 'Device Type'].map(col);
  if (head.length === 2 && head[0] === 'Title' && head[1] === 'Date') {
    throw new Error('This is the quick list from the Viewing activity page (NetflixViewingHistory.csv). It has titles and dates but no watch times. For time watched, request your data under Account, Download your personal information, and use ViewingActivity.csv from it.');
  }
  if (P! < 0 || S! < 0 || D! < 0 || T! < 0) {
    throw new Error('This is not ViewingActivity.csv. In your Netflix export, open the CONTENT_INTERACTION folder and choose ViewingActivity.csv, or drop the whole ZIP.');
  }
  const views: View[] = [];
  for (const r of rows.slice(1)) {
    if (r.length < head.length - 1) continue;
    if (X! >= 0 && r[X!]?.trim()) continue;
    const at = utcStamp(r[S!] ?? '');
    const title = (r[T!] ?? '').trim();
    if (!Number.isFinite(at) || !title) continue;
    views.push({ profile: (r[P!] ?? '').trim() || 'Unnamed', at, seconds: seconds(r[D!] ?? '0:0:0'), title, show: showOf(title), device: (V! >= 0 ? r[V!] : '')?.trim() || 'Unknown device' });
  }
  if (views.length === 0) throw new Error('This ViewingActivity.csv has no viewing in it.');
  const profiles = [...new Set(views.map((v) => v.profile))].sort();
  const years = [...new Set(views.map((v) => yearOf(v.at)))].sort((a, b) => b - a);
  const summaries: Record<string, NetflixSummary> = {};
  for (const p of ['all', ...profiles]) {
    const mine = p === 'all' ? views : views.filter((v) => v.profile === p);
    summaries[`${p}|all`] = summarise(mine);
    for (const y of years) {
      const inYear = mine.filter((v) => yearOf(v.at) === y);
      if (inYear.length) summaries[`${p}|${y}`] = summarise(inYear);
    }
  }
  return { profiles, years, summaries };
}
