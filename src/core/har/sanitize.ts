/**
 * HAR sanitizer: removes the secrets a browser's network export carries
 * (cookies, auth headers, tokens in URLs, form and JSON fields, JWTs) and
 * reports what it removed by name only, so the report is safe to read aloud.
 */

export type HarRule = 'cookies' | 'auth' | 'fields' | 'jwt' | 'bodies';
export const DEFAULT_RULES: readonly HarRule[] = ['cookies', 'auth', 'fields', 'jwt'];
export const ALL_RULES: readonly HarRule[] = [...DEFAULT_RULES, 'bodies'];

/** URL-safe, so a redacted query string still parses as a query string. */
export const MASK = 'REDACTED';

export type FindingKind = 'header' | 'cookie' | 'field' | 'jwt' | 'body' | 'value';
export interface HarFinding {
  kind: FindingKind;
  name: string;
  count: number;
}
export interface HarOptions {
  rules: readonly HarRule[];
  values: readonly string[];
}
export interface HarResult {
  text: string;
  found: HarFinding[];
  total: number;
  entries: number;
}

export class HarError extends Error {}

/** Shorter values would match inside URLs, IDs and JSON and wreck the file. */
export const MIN_VALUE_CHARS = 3;

const SECRET_SEGMENTS = new Set([
  'auth', 'authorization', 'token', 'secret', 'password', 'passwd', 'pwd', 'pass', 'session', 'sessionid', 'sid',
  'csrf', 'xsrf', 'csrftoken', 'key', 'apikey', 'signature', 'sig', 'code', 'credential', 'credentials', 'otp', 'jwt', 'bearer',
]);
// Matched inside a run-together name such as "sessionid" or "csrftoken". Short
// words like "key" and "auth" are only matched as whole segments, or "monkey"
// and "author" would be redacted.
const SECRET_SUBSTRINGS = ['token', 'secret', 'password', 'passwd', 'session', 'csrf', 'xsrf', 'apikey', 'credential', 'authorization'];

export function isSensitiveName(name: string): boolean {
  const segments = name
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
  if (segments.some((s) => SECRET_SEGMENTS.has(s))) return true;
  const joined = segments.join('');
  return SECRET_SUBSTRINGS.some((s) => joined.includes(s));
}

const JWT_RE = /eyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]*/g;
const COOKIE_HEADERS = new Set(['cookie', 'set-cookie']);

type Obj = Record<string, unknown>;
type NameValue = { name?: unknown; value?: unknown };
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const list = (v: unknown): NameValue[] => (Array.isArray(v) ? v.filter(isObj) : []);

function decodeName(raw: string): string {
  try {
    return decodeURIComponent(raw.replace(/\+/g, ' '));
  } catch {
    return raw;
  }
}

export function sanitizeHar(input: string, opts: HarOptions): HarResult {
  let har: unknown;
  try {
    har = JSON.parse(input);
  } catch {
    throw new HarError('This file is not valid JSON, so it is not a HAR file. Export it again from the Network tab with "Save all as HAR".');
  }
  const entries = isObj(har) && isObj(har.log) && Array.isArray(har.log.entries) ? har.log.entries : null;
  if (!entries) throw new HarError('This JSON has no log.entries list, so it is not a HAR file. Export it again from the Network tab with "Save all as HAR".');

  const on = new Set(opts.rules);
  const found = new Map<string, HarFinding>();
  const hit = (kind: FindingKind, name: string, n = 1) => {
    const k = `${kind}\u0000${name}`;
    const f = found.get(k);
    if (f) f.count += n;
    else found.set(k, { kind, name, count: n });
  };

  const field = (name: string) => hit('field', name);

  /** Redacts secret-named values in `a=1&b=2`. */
  const params = (s: string): string =>
    s
      .split('&')
      .map((pair) => {
        const eq = pair.indexOf('=');
        if (eq < 0) return pair;
        const name = decodeName(pair.slice(0, eq));
        const value = pair.slice(eq + 1);
        if (!value || value === MASK || !isSensitiveName(name)) return pair;
        field(name);
        return `${pair.slice(0, eq)}=${MASK}`;
      })
      .join('&');

  // The fragment is included because OAuth's implicit flow returns tokens there.
  const url = (u: string): string => {
    const hash = u.indexOf('#');
    const base = hash < 0 ? u : u.slice(0, hash);
    let frag = hash < 0 ? null : u.slice(hash + 1);
    const q = base.indexOf('?');
    const out = q < 0 ? base : base.slice(0, q + 1) + params(base.slice(q + 1));
    if (frag !== null && frag.includes('=')) frag = params(frag);
    return frag === null ? out : `${out}#${frag}`;
  };

  const nameValues = (items: NameValue[]) => {
    for (const p of items) {
      if (typeof p.name !== 'string' || typeof p.value !== 'string' || !p.value || p.value === MASK) continue;
      if (!isSensitiveName(p.name)) continue;
      p.value = MASK;
      field(p.name);
    }
  };

  const jsonTree = (node: unknown): boolean => {
    let changed = false;
    if (Array.isArray(node)) {
      for (const v of node) changed = jsonTree(v) || changed;
    } else if (isObj(node)) {
      for (const [k, v] of Object.entries(node)) {
        if (v !== null && v !== MASK && v !== '' && isSensitiveName(k)) {
          node[k] = MASK;
          field(k);
          changed = true;
        } else changed = jsonTree(v) || changed;
      }
    }
    return changed;
  };

  /** Rewrites a JSON body only when something in it was redacted, so clean bodies keep their formatting. */
  const jsonBody = (holder: Obj) => {
    if (typeof holder.text !== 'string' || holder.encoding === 'base64') return;
    const mime = typeof holder.mimeType === 'string' ? holder.mimeType : '';
    const t = holder.text.trimStart();
    if (!/json/i.test(mime) && !t.startsWith('{') && !t.startsWith('[')) return;
    let doc: unknown;
    try {
      doc = JSON.parse(holder.text);
    } catch {
      return;
    }
    if (jsonTree(doc)) holder.text = JSON.stringify(doc);
  };

  const headers = (items: NameValue[]) => {
    for (const h of items) {
      if (typeof h.name !== 'string' || typeof h.value !== 'string' || !h.value || h.value === MASK) continue;
      const lower = h.name.toLowerCase();
      if (COOKIE_HEADERS.has(lower)) {
        if (on.has('cookies')) {
          h.value = MASK;
          hit('header', lower);
        }
      } else if (isSensitiveName(h.name)) {
        if (on.has('auth')) {
          h.value = MASK;
          hit('header', lower);
        }
      } else if (on.has('fields') && /^https?:\/\//i.test(h.value)) {
        h.value = url(h.value);
      }
    }
  };

  const cookies = (items: NameValue[]) => {
    if (!on.has('cookies')) return;
    for (const c of items) {
      if (typeof c.value !== 'string' || !c.value || c.value === MASK) continue;
      c.value = MASK;
      hit('cookie', typeof c.name === 'string' ? c.name : '');
    }
  };

  for (const entry of entries) {
    if (!isObj(entry)) continue;
    const req = isObj(entry.request) ? entry.request : null;
    const res = isObj(entry.response) ? entry.response : null;

    if (req) {
      headers(list(req.headers));
      cookies(list(req.cookies));
      if (on.has('fields')) {
        if (typeof req.url === 'string') req.url = url(req.url);
        nameValues(list(req.queryString));
        if (isObj(req.postData)) {
          const pd = req.postData;
          if (typeof pd.text === 'string' && /x-www-form-urlencoded/i.test(String(pd.mimeType ?? ''))) pd.text = params(pd.text);
          else jsonBody(pd);
          nameValues(list(pd.params));
        }
      }
    }

    if (res) {
      headers(list(res.headers));
      cookies(list(res.cookies));
      if (on.has('fields') && typeof res.redirectURL === 'string') res.redirectURL = url(res.redirectURL);
      if (isObj(res.content)) {
        const c = res.content;
        if (on.has('bodies') && typeof c.text === 'string') {
          delete c.text;
          delete c.encoding;
          hit('body', '');
        } else if (on.has('fields')) jsonBody(c);
      }
    }
  }

  // Last, a pass over every string in the file: JWTs and the user's own values
  // turn up in places no field rule knows about, such as HTML and log lines.
  const values = opts.values
    .map((v) => v.trim())
    .filter((v) => v.length >= MIN_VALUE_CHARS)
    .map((v) => ({ v, re: new RegExp(v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi') }));
  const jwt = on.has('jwt');
  if (jwt || values.length) {
    const scrub = (s: string): string => {
      let out = s;
      if (jwt)
        out = out.replace(JWT_RE, () => {
          hit('jwt', '');
          return MASK;
        });
      for (const { v, re } of values)
        out = out.replace(re, () => {
          hit('value', v);
          return MASK;
        });
      return out;
    };
    const walk = (node: unknown) => {
      if (Array.isArray(node)) {
        for (let i = 0; i < node.length; i++) {
          const v: unknown = node[i];
          if (typeof v === 'string') node[i] = scrub(v);
          else walk(v);
        }
      } else if (isObj(node)) {
        for (const [k, v] of Object.entries(node)) {
          if (typeof v === 'string') node[k] = scrub(v);
          else walk(v);
        }
      }
    };
    walk(har);
  }

  const out = [...found.values()];
  return {
    text: JSON.stringify(har, null, 2),
    found: out,
    total: out.reduce((n, f) => n + f.count, 0),
    entries: entries.length,
  };
}
