/**
 * HAR viewer: a browser's network export read into rows a page can show.
 *
 * A HAR is opened to answer one of three questions: what failed, what was
 * slow, what was big. So each entry becomes a compact row (method, host,
 * path, status, type, bytes, start and duration) that can be filtered and
 * sorted for those, plus what the detail view needs: headers, query, timings
 * and the bodies. Bodies are cut at BODY_LIMIT, because a HAR with bodies runs
 * to hundreds of MB and the page only needs enough to read.
 *
 * Runs in a worker (./view.worker). Nothing is sent anywhere.
 */
import { isSensitiveName, MASK } from './sanitize';

/** Enough of a body to read an error or a JSON payload; the rest stays in the file. */
export const BODY_LIMIT = 64 * 1024;

export type HarType = 'doc' | 'fetch' | 'js' | 'css' | 'img' | 'font' | 'media' | 'other';

export interface NameValue {
  name: string;
  value: string;
}

export interface Body {
  text: string;
  cut: boolean;
  /** An image, font or other binary: described rather than shown. */
  binary: boolean;
}

export interface Timings {
  blocked: number;
  dns: number;
  connect: number;
  ssl: number;
  send: number;
  wait: number;
  receive: number;
}

export interface HarRow {
  index: number;
  method: string;
  url: string;
  host: string;
  path: string;
  status: number;
  statusText: string;
  mime: string;
  type: HarType;
  /** Bytes on the wire when recorded, else the body size. */
  size: number;
  /** Milliseconds from the first request's start. */
  offset: number;
  /** Total milliseconds, as the browser recorded it. */
  time: number;
  failed: boolean;
  httpVersion: string;
  serverIp: string;
  timings: Timings;
  request: { headers: NameValue[]; query: NameValue[]; body: Body | null };
  response: { headers: NameValue[]; body: Body | null };
}

export interface HarView {
  rows: HarRow[];
  /** Header values that would hand over a session or a key if the file were shared. */
  secrets: number;
  creator: string;
}

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown) => (typeof v === 'string' ? v : '');
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : -1);
const pairs = (v: unknown): NameValue[] => (Array.isArray(v) ? v.filter(isObj).map((p) => ({ name: str(p.name), value: str(p.value) })) : []);

const EXT: Record<string, HarType> = {
  js: 'js', mjs: 'js', css: 'css', png: 'img', jpg: 'img', jpeg: 'img', gif: 'img', webp: 'img', avif: 'img', svg: 'img', ico: 'img',
  woff: 'font', woff2: 'font', ttf: 'font', otf: 'font', mp4: 'media', webm: 'media', mp3: 'media', m4a: 'media', ogg: 'media', wav: 'media',
  html: 'doc', htm: 'doc', json: 'fetch',
};

export function classify(mime: string, url: string): HarType {
  const m = mime.toLowerCase().split(';')[0]!.trim();
  if (/javascript|ecmascript/.test(m)) return 'js';
  if (m === 'text/css') return 'css';
  if (m.startsWith('image/')) return 'img';
  if (m.startsWith('font/') || /font-woff|x-font|opentype|truetype/.test(m)) return 'font';
  if (m.startsWith('video/') || m.startsWith('audio/')) return 'media';
  if (m === 'text/html' || m === 'application/xhtml+xml') return 'doc';
  if (/json|xml|text\/plain|x-www-form-urlencoded|grpc|protobuf/.test(m)) return 'fetch';
  const path = url.split(/[?#]/, 1)[0] ?? '';
  const ext = /\.([a-z0-9]+)$/i.exec(path)?.[1]?.toLowerCase();
  return (ext && EXT[ext]) || 'other';
}

const TEXTUAL = /^text\/|json|xml|javascript|ecmascript|x-www-form-urlencoded|svg|graphql/;

function bodyOf(text: string, mime: string, encoding: string): Body {
  if (encoding === 'base64') {
    if (!TEXTUAL.test(mime.toLowerCase())) return { text: '', cut: false, binary: true };
    try {
      const bytes = Uint8Array.from(atob(text.slice(0, Math.ceil((BODY_LIMIT * 4) / 3) + 4).replace(/=+$/, '')), (c) => c.charCodeAt(0));
      const decoded = new TextDecoder().decode(bytes);
      return { text: decoded.slice(0, BODY_LIMIT), cut: decoded.length > BODY_LIMIT || text.length > Math.ceil((BODY_LIMIT * 4) / 3) + 4, binary: false };
    } catch {
      return { text: '', cut: false, binary: true };
    }
  }
  return { text: text.slice(0, BODY_LIMIT), cut: text.length > BODY_LIMIT, binary: false };
}

function split(url: string): { host: string; path: string } {
  try {
    const u = new URL(url);
    return { host: u.host, path: u.pathname || '/' };
  } catch {
    return { host: '', path: url };
  }
}

const COOKIE_HEADERS = new Set(['cookie', 'set-cookie']);
const isSecret = (h: NameValue) => h.value !== '' && h.value !== MASK && (COOKIE_HEADERS.has(h.name.toLowerCase()) || isSensitiveName(h.name));

export function readHar(input: string): HarView {
  let har: unknown;
  try {
    har = JSON.parse(input);
  } catch {
    throw new Error('This file is not valid JSON, so it is not a HAR file. Export it again from the Network tab with "Save all as HAR".');
  }
  const log = isObj(har) && isObj(har.log) ? har.log : null;
  const entries = log && Array.isArray(log.entries) ? log.entries.filter(isObj) : null;
  if (!log || !entries) throw new Error('This JSON has no log.entries list, so it is not a HAR file. Export it again from the Network tab with "Save all as HAR".');

  const starts = entries.map((e) => Date.parse(str(e.startedDateTime)));
  const first = Math.min(...starts.filter(Number.isFinite));
  let secrets = 0;

  const rows = entries.map((e, index): HarRow => {
    const req = isObj(e.request) ? e.request : {};
    const res = isObj(e.response) ? e.response : {};
    const content = isObj(res.content) ? res.content : {};
    const t = isObj(e.timings) ? e.timings : {};
    const url = str(req.url);
    const mime = str(content.mimeType) || pairs(res.headers).find((h) => h.name.toLowerCase() === 'content-type')?.value || '';
    const status = Math.max(0, num(res.status));
    const transfer = num(res._transferSize);
    const body = Math.max(num(res.bodySize), num(content.size), 0);
    const reqHeaders = pairs(req.headers);
    const resHeaders = pairs(res.headers);
    secrets += reqHeaders.filter(isSecret).length + resHeaders.filter(isSecret).length;
    const post = isObj(req.postData) ? req.postData : null;
    return {
      index,
      method: str(req.method) || 'GET',
      url,
      ...split(url),
      status,
      statusText: str(res.statusText),
      mime,
      type: classify(mime, url),
      size: transfer >= 0 ? transfer : body,
      offset: Number.isFinite(starts[index]!) && Number.isFinite(first) ? Math.max(0, Math.round(starts[index]! - first)) : 0,
      time: Math.max(0, Math.round(num(e.time))),
      failed: status === 0 || status >= 400,
      httpVersion: str(res.httpVersion) || str(req.httpVersion),
      serverIp: str(e.serverIPAddress),
      timings: {
        blocked: num(t.blocked), dns: num(t.dns), connect: num(t.connect), ssl: num(t.ssl), send: num(t.send), wait: num(t.wait), receive: num(t.receive),
      },
      request: { headers: reqHeaders, query: pairs(req.queryString), body: post && typeof post.text === 'string' ? bodyOf(post.text, str(post.mimeType), '') : null },
      response: { headers: resHeaders, body: typeof content.text === 'string' ? bodyOf(content.text, mime, str(content.encoding)) : null },
    };
  });

  const creator = isObj(log.creator) ? [str(log.creator.name), str(log.creator.version)].filter(Boolean).join(' ') : '';
  return { rows, secrets, creator };
}

export interface Summary {
  requests: number;
  bytes: number;
  failed: number;
  /** First start to last finish, in milliseconds. */
  span: number;
  hosts: number;
}

export function summarise(rows: readonly HarRow[]): Summary {
  return {
    requests: rows.length,
    bytes: rows.reduce((n, r) => n + r.size, 0),
    failed: rows.filter((r) => r.failed).length,
    span: rows.reduce((n, r) => Math.max(n, r.offset + r.time), 0),
    hosts: new Set(rows.map((r) => r.host)).size,
  };
}

export interface Filter {
  text: string;
  type: HarType | 'all';
  failedOnly: boolean;
}

export function filterRows(rows: readonly HarRow[], f: Filter): HarRow[] {
  const needle = f.text.trim().toLowerCase();
  return rows.filter(
    (r) => (f.type === 'all' || r.type === f.type) && (!f.failedOnly || r.failed) && (!needle || r.url.toLowerCase().includes(needle) || String(r.status) === needle || r.method.toLowerCase() === needle),
  );
}

export type SortKey = 'start' | 'time' | 'size' | 'status';

export function sortRows(rows: readonly HarRow[], key: SortKey): HarRow[] {
  const by: Record<SortKey, (a: HarRow, b: HarRow) => number> = {
    start: (a, b) => a.offset - b.offset || a.index - b.index,
    time: (a, b) => b.time - a.time || a.index - b.index,
    size: (a, b) => b.size - a.size || a.index - b.index,
    status: (a, b) => b.status - a.status || a.index - b.index,
  };
  return [...rows].sort(by[key]);
}
