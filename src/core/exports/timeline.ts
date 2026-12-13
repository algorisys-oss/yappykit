/**
 * Google Maps Timeline, from any of the shapes Google has written it in:
 *
 * - Takeout before 2024: Semantic Location History/YYYY/YYYY_MONTH.json,
 *   `timelineObjects` of `placeVisit` (with the place's name) and
 *   `activitySegment` (mode, distance, waypoints), coordinates as E7 integers.
 * - Takeout's Records.json: raw points only. It can be hundreds of megabytes,
 *   so it is scanned for coordinates and times rather than parsed into objects,
 *   and it is used only when nothing richer was given.
 * - Since 2024, Timeline lives on the phone. Android exports Timeline.json
 *   with `semanticSegments` (visits, activities, `timelinePath`) and a
 *   profile naming home and work; coordinates are "12.97°, 77.59°" strings.
 * - The iPhone app exports a top-level array of the same segments, with
 *   "geo:lat,lng" strings, string numbers and path times as minute offsets.
 *
 * Everything becomes visits, moves and path points, then per-year summaries.
 * There is no map tile and no place lookup: both would send the coordinates
 * to a server. Places are named only when the export names them.
 */
import { addTime, top, yearOf, type NamedText } from './stats';

interface Visit { start: number; end: number; lat: number; lng: number; key: string; name: string; sub?: string; semantic?: string }
interface Move { start: number; end: number; mode: string; meters: number; from?: [number, number]; to?: [number, number]; path: [number, number][] }
interface PathPoint { t: number; lat: number; lng: number; group: string }

export interface TimelineSummary {
  meters: number;
  movingMs: number;
  modes: { name: string; meters: number; ms: number }[];
  visits: number;
  places: number;
  topPlaces: { name: string; sub?: string; ms: number; visits: number }[];
  days: number;
  farthest: { label: string; km: number } | null;
  /** Moving time by hour and weekday. */
  hours: number[];
  weekdays: number[];
  first: number | null;
  last: number | null;
  /** Lines as flat [lat, lng, lat, lng, ...], and stops as flat pairs. Capped at TRACE_POINTS. */
  trace: { lines: number[][]; stops: number[] };
}

export interface TimelineReport {
  source: 'semantic' | 'records';
  years: number[];
  home: { lat: number; lng: number; label: string } | null;
  summaries: Record<string, TimelineSummary>;
}

/** Enough for a dense picture at any screen size; a decade of history has millions. */
export const TRACE_POINTS = 40_000;

const R = 6_371_000;
export function haversine(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const rad = Math.PI / 180;
  const a = Math.sin(((lat2 - lat1) * rad) / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(((lng2 - lng1) * rad) / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
}

const MODES: [RegExp, string][] = [
  [/^(walking|on_foot|walk)$/, 'Walking'],
  [/^running$/, 'Running'],
  [/^(cycling|on_bicycle|biking)$/, 'Cycling'],
  [/^(in_passenger_vehicle|in_vehicle|driving|in_car|in_taxi|automotive)$/, 'Driving'],
  [/^motorcycling$/, 'Motorcycle'],
  [/^in_bus$/, 'Bus'],
  [/^(in_train|in_subway|in_tram|in_rail_vehicle|in_cable_car|in_funicular)$/, 'Train and metro'],
  [/^(in_ferry|boating|sailing)$/, 'Ferry and boat'],
  [/^flying$/, 'Flying'],
];
function modeOf(raw: unknown): string {
  const t = String(raw ?? '').toLowerCase();
  for (const [re, name] of MODES) if (re.test(t) || re.test(`in_${t}`)) return name;
  return 'Other';
}

const SEMANTIC: Record<string, string> = { home: 'Home', inferred_home: 'Home', type_home: 'Home', work: 'Work', inferred_work: 'Work', type_work: 'Work' };
const semanticName = (s: unknown) => SEMANTIC[String(s ?? '').toLowerCase()];

const num = (v: unknown) => (typeof v === 'number' ? v : typeof v === 'string' ? Number(v) : NaN);
const time = (v: unknown) => (typeof v === 'string' && /^\d+$/.test(v) ? Number(v) : typeof v === 'string' ? Date.parse(v) : NaN);

/** "12.97°, 77.59°", "geo:12.97,77.59", or { latLng: ... }. */
function latLng(v: unknown): [number, number] | undefined {
  if (v && typeof v === 'object' && 'latLng' in v) return latLng((v as { latLng: unknown }).latLng);
  if (typeof v !== 'string') return undefined;
  const m = /(-?\d+(?:\.\d+)?)°?\s*,\s*(-?\d+(?:\.\d+)?)/.exec(v.replace(/^geo:/, ''));
  if (!m) return undefined;
  const lat = Number(m[1]), lng = Number(m[2]);
  return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? [lat, lng] : undefined;
}
function e7(o: unknown, latKey = 'latitudeE7', lngKey = 'longitudeE7'): [number, number] | undefined {
  if (!o || typeof o !== 'object') return undefined;
  const r = o as Record<string, unknown>;
  const lat = num(r[latKey]) / 1e7, lng = num(r[lngKey]) / 1e7;
  return Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? [lat, lng] : undefined;
}

const nearby = (lat: number, lng: number) => `Place near ${lat.toFixed(3)}, ${lng.toFixed(3)}`;

interface Parsed { visits: Visit[]; moves: Move[]; path: PathPoint[]; homeId?: string; homeAt?: [number, number] }

function fromSemanticTakeout(json: { timelineObjects?: unknown[] }, out: Parsed) {
  for (const o of json.timelineObjects ?? []) {
    const obj = o as Record<string, Record<string, unknown>>;
    if (obj.placeVisit) {
      const v = obj.placeVisit, loc = (v.location ?? {}) as Record<string, unknown>, d = (v.duration ?? {}) as Record<string, unknown>;
      const at = e7(loc);
      const start = time(d.startTimestamp ?? d.startTimestampMs), end = time(d.endTimestamp ?? d.endTimestampMs);
      if (!at || !Number.isFinite(start) || !Number.isFinite(end)) continue;
      const semantic = semanticName(loc.semanticType);
      out.visits.push({ start, end, lat: at[0], lng: at[1], key: String(loc.placeId ?? `${at[0].toFixed(3)},${at[1].toFixed(3)}`), name: typeof loc.name === 'string' ? loc.name : semantic ?? nearby(at[0], at[1]), sub: typeof loc.address === 'string' ? loc.address : undefined, semantic });
    } else if (obj.activitySegment) {
      const a = obj.activitySegment, d = (a.duration ?? {}) as Record<string, unknown>;
      const start = time(d.startTimestamp ?? d.startTimestampMs), end = time(d.endTimestamp ?? d.endTimestampMs);
      if (!Number.isFinite(start) || !Number.isFinite(end)) continue;
      const wp = ((a.waypointPath as { waypoints?: unknown[] } | undefined)?.waypoints ?? []).map((w) => e7(w, 'latE7', 'lngE7'));
      const raw = ((a.simplifiedRawPath as { points?: unknown[] } | undefined)?.points ?? []).map((w) => e7(w, 'latE7', 'lngE7'));
      const meters = num(a.distance);
      out.moves.push({ start, end, mode: modeOf(a.activityType), meters: Number.isFinite(meters) ? meters : 0, from: e7(a.startLocation), to: e7(a.endLocation), path: (wp.length ? wp : raw).filter((p): p is [number, number] => !!p) });
    }
  }
}

/** Android's Timeline.json segments and the iPhone's array share a shape, apart from how coordinates and numbers are written. */
function fromSegments(segments: unknown[], out: Parsed) {
  segments.forEach((s, i) => {
    const seg = s as Record<string, unknown>;
    const start = time(seg.startTime), end = time(seg.endTime);
    if (!Number.isFinite(start) || !Number.isFinite(end)) return;
    const visit = seg.visit as { topCandidate?: Record<string, unknown> } | undefined;
    if (visit?.topCandidate) {
      const c = visit.topCandidate;
      const at = latLng(c.placeLocation);
      if (at) {
        const semantic = semanticName(c.semanticType);
        out.visits.push({ start, end, lat: at[0], lng: at[1], key: String(c.placeId ?? c.placeID ?? `${at[0].toFixed(3)},${at[1].toFixed(3)}`), name: semantic ?? nearby(at[0], at[1]), semantic });
      }
    }
    const act = seg.activity as Record<string, unknown> | undefined;
    if (act) {
      const meters = num(act.distanceMeters);
      out.moves.push({ start, end, mode: modeOf((act.topCandidate as Record<string, unknown> | undefined)?.type), meters: Number.isFinite(meters) ? meters : 0, from: latLng(act.start), to: latLng(act.end), path: [] });
    }
    const path = seg.timelinePath as Record<string, unknown>[] | undefined;
    if (Array.isArray(path)) {
      for (const p of path) {
        const at = latLng(p.point);
        const t = p.time !== undefined ? time(p.time) : start + num(p.durationMinutesOffsetFromStartTime) * 60_000;
        if (at && Number.isFinite(t)) out.path.push({ t, lat: at[0], lng: at[1], group: `s${i}` });
      }
    }
  });
}

/** Records.json without JSON.parse: a 500 MB file as objects would not fit; as one string and a scan, it does. */
function scanRecords(text: string, out: Parsed) {
  const re = /"latitudeE7"\s*:\s*(-?\d+)\s*,\s*"longitudeE7"\s*:\s*(-?\d+)[\s\S]*?"timestamp(?:Ms)?"\s*:\s*"([^"]+)"/g;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    const lat = Number(m[1]) / 1e7, lng = Number(m[2]) / 1e7, t = time(m[3]);
    if (Math.abs(lat) <= 90 && Math.abs(lng) <= 180 && Number.isFinite(t)) out.path.push({ t, lat, lng, group: 'records' });
  }
}

const localDay = (t: number) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
};

/** Every `stride`th point, keeping each line's ends. */
function thin(lines: number[][], cap: number): number[][] {
  const total = lines.reduce((n, l) => n + l.length / 2, 0);
  if (total <= cap) return lines;
  const stride = Math.ceil(total / cap);
  let seen = 0;
  const out: number[][] = [];
  for (const l of lines) {
    const n = l.length / 2;
    const kept: number[] = [];
    for (let k = 0; k < n; k++, seen++) if (seen % stride === 0 || (n <= stride && (k === 0 || k === n - 1))) kept.push(l[2 * k]!, l[2 * k + 1]!);
    if (kept.length >= 4) out.push(kept);
  }
  return out;
}

function summarise(visits: Visit[], moves: Move[], path: PathPoint[], home: TimelineReport['home']): TimelineSummary {
  const modes = new Map<string, { name: string; meters: number; ms: number }>();
  const places = new Map<string, { name: string; sub?: string; ms: number; visits: number }>();
  const hours = new Array<number>(24).fill(0), weekdays = new Array<number>(7).fill(0);
  const days = new Set<string>();
  let meters = 0, movingMs = 0, first = Infinity, last = -Infinity;
  let farthest: TimelineSummary['farthest'] = null;
  const consider = (lat: number, lng: number, label: string) => {
    if (!home) return;
    const km = haversine(home.lat, home.lng, lat, lng) / 1000;
    if (!farthest || km > farthest.km) farthest = { label, km };
  };
  const span = (s: number, e: number) => {
    first = Math.min(first, s);
    last = Math.max(last, e);
    days.add(localDay(s));
    if (localDay(e) !== localDay(s)) days.add(localDay(e));
  };

  for (const m of moves) {
    const ms = Math.max(0, m.end - m.start);
    const t = modes.get(m.mode) ?? { name: m.mode, meters: 0, ms: 0 };
    t.meters += m.meters;
    t.ms += ms;
    modes.set(m.mode, t);
    meters += m.meters;
    movingMs += ms;
    addTime(hours, weekdays, m.start, ms);
    span(m.start, m.end);
    if (m.to) consider(m.to[0], m.to[1], nearby(m.to[0], m.to[1]));
  }
  for (const v of visits) {
    const p = places.get(v.key) ?? { name: v.name, sub: v.sub, ms: 0, visits: 0 };
    p.ms += Math.max(0, v.end - v.start);
    p.visits++;
    places.set(v.key, p);
    span(v.start, v.end);
    consider(v.lat, v.lng, v.name);
  }
  for (const p of path) span(p.t, p.t);

  // Lines: each move from its start, through the path points inside its time, to its end; leftover path points by their own segment.
  const sorted = [...moves].sort((a, b) => a.start - b.start);
  const inside = new Map<Move, PathPoint[]>();
  const loose = new Map<string, PathPoint[]>();
  for (const p of [...path].sort((a, b) => a.t - b.t)) {
    let lo = 0, hi = sorted.length - 1, hit: Move | undefined;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1, m = sorted[mid]!;
      if (p.t < m.start) hi = mid - 1;
      else if (p.t > m.end) lo = mid + 1;
      else { hit = m; break; }
    }
    if (hit) (inside.get(hit) ?? inside.set(hit, []).get(hit)!).push(p);
    else (loose.get(p.group) ?? loose.set(p.group, []).get(p.group)!).push(p);
  }
  const lines: number[][] = [];
  for (const m of sorted) {
    const pts: number[] = [];
    if (m.from) pts.push(m.from[0], m.from[1]);
    for (const q of m.path) pts.push(q[0], q[1]);
    for (const q of inside.get(m) ?? []) pts.push(q.lat, q.lng);
    if (m.to) pts.push(m.to[0], m.to[1]);
    if (pts.length >= 4) lines.push(pts);
  }
  for (const pts of loose.values()) if (pts.length >= 2) lines.push(pts.flatMap((q) => [q.lat, q.lng]));
  const stops: number[] = [];
  const seenStop = new Set<string>();
  for (const v of visits) if (!seenStop.has(v.key)) { seenStop.add(v.key); stops.push(v.lat, v.lng); }

  return {
    meters,
    movingMs,
    modes: [...modes.values()].sort((a, b) => b.meters - a.meters || b.ms - a.ms),
    visits: visits.length,
    places: places.size,
    topPlaces: top(places.values(), 10, (p) => p.ms),
    days: days.size,
    farthest,
    hours,
    weekdays,
    first: Number.isFinite(first) ? first : null,
    last: Number.isFinite(last) ? last : null,
    trace: { lines: thin(lines, TRACE_POINTS), stops: stops.slice(0, 2 * 5000) },
  };
}

export function timelineReport(files: NamedText[]): TimelineReport {
  const out: Parsed = { visits: [], moves: [], path: [] };
  const records: NamedText[] = [];
  let understood = false;
  for (const f of files) {
    if (/(^|\/)Records\.json$/i.test(f.name) || (/"latitudeE7"/.test(f.text.slice(0, 4096)) && !/"timelineObjects"/.test(f.text.slice(0, 4096)))) {
      records.push(f);
      understood = true;
      continue;
    }
    let json: unknown;
    try { json = JSON.parse(f.text); } catch { continue; }
    if (Array.isArray(json)) { fromSegments(json, out); understood = true; }
    else if (json && typeof json === 'object') {
      const o = json as Record<string, unknown>;
      if (Array.isArray(o.timelineObjects)) { fromSemanticTakeout(o as { timelineObjects: unknown[] }, out); understood = true; }
      if (Array.isArray(o.semanticSegments)) { fromSegments(o.semanticSegments, out); understood = true; }
      const homeEntry = ((o.userLocationProfile as { frequentPlaces?: Record<string, unknown>[] } | undefined)?.frequentPlaces ?? []).find((p) => String(p.label).toUpperCase() === 'HOME');
      if (homeEntry) { out.homeId = String(homeEntry.placeId ?? ''); out.homeAt = latLng(homeEntry.placeLocation); }
    }
  }
  if (!understood) {
    throw new Error('This does not look like location history. Drop Timeline.json exported from Google Maps on your phone, or the Takeout ZIP with Semantic Location History or Records.json.');
  }

  // Overlapping files (two copies of a month, old Takeout and a new export) count once.
  const once = <T>(list: T[], key: (t: T) => string) => { const seen = new Set<string>(); return list.filter((t) => !seen.has(key(t)) && !!seen.add(key(t))); };
  let visits = once(out.visits, (v) => `${v.start}|${v.key}`);
  let moves = once(out.moves, (m) => `${m.start}|${m.end}|${m.mode}`);
  let path = once(out.path, (p) => `${p.t}|${p.lat}|${p.lng}`);
  const source: TimelineReport['source'] = visits.length || moves.length || path.length ? 'semantic' : 'records';
  if (source === 'records') {
    for (const r of records) scanRecords(r.text, out);
    path = out.path;
    visits = [];
    moves = [];
  }

  // Home: what the export calls home, else the place with the most time.
  let home: TimelineReport['home'] = null;
  const named = visits.find((v) => v.semantic === 'Home' || (out.homeId && v.key === out.homeId));
  if (named) home = { lat: named.lat, lng: named.lng, label: 'Home' };
  else if (out.homeAt) home = { lat: out.homeAt[0], lng: out.homeAt[1], label: 'Home' };
  else if (visits.length) {
    const time = new Map<string, number>();
    for (const v of visits) time.set(v.key, (time.get(v.key) ?? 0) + v.end - v.start);
    const k = [...time.entries()].sort((a, b) => b[1] - a[1])[0]![0];
    const v = visits.find((x) => x.key === k)!;
    home = { lat: v.lat, lng: v.lng, label: v.name };
  }

  const years = new Set<number>();
  for (const v of visits) years.add(yearOf(v.start));
  for (const m of moves) years.add(yearOf(m.start));
  for (const p of path) years.add(yearOf(p.t));
  const summaries: Record<string, TimelineSummary> = { all: summarise(visits, moves, path, home) };
  for (const y of years) summaries[String(y)] = summarise(visits.filter((v) => yearOf(v.start) === y), moves.filter((m) => yearOf(m.start) === y), path.filter((p) => yearOf(p.t) === y), home);
  return { source, years: [...years].sort((a, b) => b - a), home, summaries };
}
