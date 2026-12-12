/**
 * Spotify Wrapped for any period, from the privacy export.
 *
 * Two exports exist. "Account data" has StreamingHistory_music_N.json (older:
 * StreamingHistoryN.json) with endTime, artistName, trackName, msPlayed for
 * the last year. "Extended streaming history" has
 * Streaming_History_Audio_YYYY_N.json with ts, ms_played and
 * master_metadata_* for the account's whole life. Both are read. Rankings are
 * by time listened; a play counts from 30 seconds, Spotify's own threshold.
 */
import { addTime, baseName, top, utcStamp, yearOf, type NamedText } from './stats';

export const PLAY_MS = 30_000;

interface Play { at: number; ms: number; track: string | null; artist: string | null; show: string | null }

export interface SpotifySummary {
  ms: number;
  plays: number;
  podcastMs: number;
  artists: number;
  tracks: number;
  topArtists: { name: string; ms: number; plays: number }[];
  topTracks: { name: string; artist: string; ms: number; plays: number }[];
  topShows: { name: string; ms: number }[];
  hours: number[];
  weekdays: number[];
  first: number;
  last: number;
}

export interface SpotifyReport {
  years: number[];
  /** "all" and each year as a string. */
  summaries: Record<string, SpotifySummary>;
}

const isHistory = (name: string) => /^Streaming_?History.*\.json$/i.test(baseName(name)) && !/Video/i.test(baseName(name));

function playsFrom(file: NamedText): Play[] {
  const rows: unknown = JSON.parse(file.text);
  if (!Array.isArray(rows)) return [];
  const out: Play[] = [];
  for (const r of rows as Record<string, unknown>[]) {
    if (typeof r.ts === 'string') {
      const at = Date.parse(r.ts);
      const ms = Number(r.ms_played) || 0;
      const track = (r.master_metadata_track_name as string | null) ?? null;
      const show = (r.episode_show_name as string | null) ?? null;
      if (!Number.isFinite(at) || (!track && !show)) continue;
      out.push({ at, ms, track, artist: (r.master_metadata_album_artist_name as string | null) ?? null, show: track ? null : show });
    } else if (typeof r.endTime === 'string') {
      const at = utcStamp(r.endTime);
      const ms = Number(r.msPlayed) || 0;
      if (!Number.isFinite(at)) continue;
      if (typeof r.trackName === 'string') out.push({ at, ms, track: r.trackName, artist: (r.artistName as string) ?? null, show: null });
      else if (typeof r.podcastName === 'string') out.push({ at, ms, track: null, artist: null, show: r.podcastName });
    }
  }
  return out;
}

function summarise(plays: readonly Play[]): SpotifySummary {
  const artists = new Map<string, { name: string; ms: number; plays: number }>();
  const tracks = new Map<string, { name: string; artist: string; ms: number; plays: number }>();
  const shows = new Map<string, { name: string; ms: number }>();
  const hours = Array<number>(24).fill(0), weekdays = Array<number>(7).fill(0);
  let ms = 0, count = 0, podcastMs = 0, first = Infinity, last = -Infinity;
  for (const p of plays) {
    ms += p.ms;
    first = Math.min(first, p.at);
    last = Math.max(last, p.at);
    addTime(hours, weekdays, p.at, p.ms);
    const counted = p.ms >= PLAY_MS ? 1 : 0;
    if (p.show) {
      podcastMs += p.ms;
      const s = shows.get(p.show) ?? { name: p.show, ms: 0 };
      s.ms += p.ms;
      shows.set(p.show, s);
      continue;
    }
    count += counted;
    const artist = p.artist ?? 'Unknown artist';
    const a = artists.get(artist) ?? { name: artist, ms: 0, plays: 0 };
    a.ms += p.ms; a.plays += counted;
    artists.set(artist, a);
    const key = `${artist}\u0000${p.track}`;
    const t = tracks.get(key) ?? { name: p.track!, artist, ms: 0, plays: 0 };
    t.ms += p.ms; t.plays += counted;
    tracks.set(key, t);
  }
  return {
    ms, plays: count, podcastMs, artists: artists.size, tracks: tracks.size,
    topArtists: top(artists.values(), 10, (a) => a.ms),
    topTracks: top(tracks.values(), 10, (t) => t.ms),
    topShows: top(shows.values(), 5, (s) => s.ms),
    hours, weekdays, first, last,
  };
}

export function spotifyReport(files: readonly NamedText[]): SpotifyReport {
  const history = files.filter((f) => isHistory(f.name));
  if (history.length === 0) {
    throw new Error('No listening history in these files. Look for StreamingHistory_music_0.json, or Streaming_History_Audio_... in the extended export, or drop the whole ZIP from Spotify.');
  }
  // The same stream can appear in both exports; keep one per moment and track.
  const seen = new Set<string>();
  const plays = history.flatMap(playsFrom).filter((p) => {
    const k = `${Math.round(p.at / 60_000)}|${p.track ?? p.show}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  if (plays.length === 0) throw new Error('These StreamingHistory files have no plays in them.');
  const years = [...new Set(plays.map((p) => yearOf(p.at)))].sort((a, b) => b - a);
  const summaries: Record<string, SpotifySummary> = { all: summarise(plays) };
  for (const y of years) summaries[String(y)] = summarise(plays.filter((p) => yearOf(p.at) === y));
  return { years, summaries };
}
