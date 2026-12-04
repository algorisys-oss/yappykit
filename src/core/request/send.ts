/**
 * Sending a RequestModel from the visitor's own browser with fetch().
 *
 * The request goes straight from the browser to the URL; nothing passes
 * through YappyKit. That makes it subject to the browser's rules, and most
 * of this module is about saying which rule got in the way, because a bare
 * "Failed to fetch" tells nobody anything.
 */
import { basicAuthValue, hasHeader, usableHeaders, type Header, type RequestModel } from './model';

export class RequestInputError extends Error {}

/** Headers the Fetch standard does not let a page set; the browser drops them without an error. */
const FORBIDDEN = new Set([
  'accept-charset', 'accept-encoding', 'access-control-request-headers', 'access-control-request-method',
  'connection', 'content-length', 'cookie', 'cookie2', 'date', 'dnt', 'expect', 'host', 'keep-alive',
  'origin', 'referer', 'set-cookie', 'te', 'trailer', 'transfer-encoding', 'upgrade', 'via',
]);

export function droppedHeaders(headers: readonly Header[]): string[] {
  return usableHeaders(headers)
    .map((h) => h.name)
    .filter((n) => {
      const l = n.toLowerCase();
      return FORBIDDEN.has(l) || l.startsWith('proxy-') || l.startsWith('sec-');
    });
}

export function buildFetch(r: RequestModel): { url: string; init: RequestInit & { headers: [string, string][] }; notes: string[] } {
  let parsed: URL;
  try {
    parsed = new URL(r.url.trim());
  } catch {
    throw new RequestInputError('Type the full address, starting with https://');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new RequestInputError('Only http:// or https:// addresses can be requested from a browser.');
  }
  const method = r.method.trim().toUpperCase() || 'GET';
  const headers: [string, string][] = usableHeaders(r.headers).map((h) => [h.name, h.value]);
  if (r.auth && !hasHeader(r.headers, 'Authorization')) headers.push(['Authorization', basicAuthValue(r.auth)]);

  const notes: string[] = [];
  const noBody = method === 'GET' || method === 'HEAD';
  if (noBody && r.body) notes.push(`${method} requests cannot carry a body in a browser, so the body was not sent.`);

  return {
    url: parsed.href,
    init: {
      method,
      headers,
      body: noBody || !r.body ? undefined : r.body,
      mode: 'cors',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      cache: 'no-store',
      redirect: 'follow',
    },
    notes,
  };
}

export type FailureKind = 'invalid' | 'mixed-content' | 'offline' | 'cors-or-network' | 'aborted';

export function describeFailure(ctx: { url: string; pageProtocol: string; online: boolean }): { kind: FailureKind; message: string } {
  if (!ctx.online) {
    return { kind: 'offline', message: 'Your browser is offline, so the request could not be sent.' };
  }
  let host = '';
  let protocol = '';
  try {
    const u = new URL(ctx.url);
    host = u.hostname;
    protocol = u.protocol;
  } catch {
    /* already validated before sending */
  }
  const local = host === 'localhost' || host === '127.0.0.1' || host === '[::1]' || host.endsWith('.localhost');
  if (ctx.pageProtocol === 'https:' && protocol === 'http:' && !local) {
    return {
      kind: 'mixed-content',
      message:
        'The browser blocked this because the address starts with http://. A secure page (https) may not request an insecure address. Use the https:// address if the site has one.',
    };
  }
  return {
    kind: 'cors-or-network',
    message:
      'The browser blocked the response or could not reach the server. Most often this is CORS: the site does not allow pages on other websites to read its responses, so the browser hides the reply from this page. It can also mean the address is wrong or the server is down. The browser does not tell a page which, on purpose; the developer tools console (F12) shows the exact reason.',
  };
}

export type SendResult =
  | {
      ok: true;
      status: number;
      statusText: string;
      url: string;
      redirected: boolean;
      headers: [string, string][];
      contentType: string;
      text: string;
      binary: boolean;
      bytes: number;
      ms: number;
      notes: string[];
    }
  | { ok: false; kind: FailureKind; message: string; notes: string[] };

export async function sendRequest(
  r: RequestModel,
  env: {
    fetchImpl: (url: string, init: RequestInit) => Promise<Response>;
    now: () => number;
    pageProtocol: string;
    online: boolean;
    signal?: AbortSignal;
  },
): Promise<SendResult> {
  let built: ReturnType<typeof buildFetch>;
  try {
    built = buildFetch(r);
  } catch (err) {
    if (err instanceof RequestInputError) return { ok: false, kind: 'invalid', message: err.message, notes: [] };
    throw err;
  }
  const dropped = droppedHeaders(r.headers);
  const notes = [...built.notes];
  if (dropped.length) notes.push(`Browsers do not let a page set ${dropped.join(', ')}, so ${dropped.length === 1 ? 'it was' : 'they were'} not sent.`);

  const start = env.now();
  try {
    const res = await env.fetchImpl(built.url, { ...built.init, signal: env.signal });
    const buf = new Uint8Array(await res.arrayBuffer());
    const ms = Math.round(env.now() - start);
    let text = '';
    let binary = false;
    try {
      text = new TextDecoder('utf-8', { fatal: true }).decode(buf);
    } catch {
      binary = true;
    }
    return {
      ok: true,
      status: res.status,
      statusText: res.statusText,
      url: res.url || built.url,
      redirected: res.redirected,
      headers: [...res.headers.entries()],
      contentType: res.headers.get('content-type') ?? '',
      text,
      binary,
      bytes: buf.byteLength,
      ms,
      notes,
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return { ok: false, kind: 'aborted', message: 'The request was stopped.', notes };
    }
    return { ok: false, ...describeFailure({ url: built.url, pageProtocol: env.pageProtocol, online: env.online }), notes };
  }
}

/** Indent a JSON response for reading. Anything that is not valid JSON comes back untouched. */
export function prettyBody(text: string, contentType: string): string {
  if (!/[/+]json\b/i.test(contentType)) return text;
  try {
    return JSON.stringify(JSON.parse(text), null, 2);
  } catch {
    return text;
  }
}
