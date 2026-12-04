/**
 * The HTTP headers a developer meets every week: what each one does, who sends
 * it, and a realistic value. Security headers are marked, because a missing one
 * is the usual finding in a site audit.
 */
import type { RefEntry } from './search';

export type HeaderSide = 'request' | 'response' | 'both';

export interface HeaderDef {
  name: string;
  side: HeaderSide;
  text: string;
  example: string;
  security?: boolean;
  keywords?: string;
}

type Row = [name: string, side: HeaderSide, text: string, example: string, keywords?: string];

const GENERAL: Row[] = [
  ['Content-Type', 'both', 'What format the body is in, and its character set. A wrong value is a common cause of 415 errors and garbled text.', 'application/json; charset=utf-8', 'mime media type'],
  ['Content-Length', 'both', 'The size of the body in bytes.', '348'],
  ['Content-Encoding', 'both', 'How the body was compressed. The receiver undoes it before reading.', 'gzip', 'compression br brotli'],
  ['Content-Language', 'both', 'The language the content is written for.', 'en-GB'],
  ['Content-Disposition', 'response', 'Whether to show the body in the browser (inline) or download it, and under what file name.', 'attachment; filename="report.pdf"', 'download filename'],
  ['Transfer-Encoding', 'both', 'How the body is sent across the connection. "chunked" means in pieces of unknown total size. HTTP/1.1 only.', 'chunked'],
  ['Connection', 'both', 'Whether to keep the connection open after this message. HTTP/1.1 only; HTTP/2 and 3 ignore it.', 'keep-alive'],
  ['Cache-Control', 'both', 'Who may cache the response and for how long. The main caching header.', 'public, max-age=31536000, immutable', 'cache no-store no-cache'],
  ['Date', 'both', 'When the message was created, in GMT.', 'Fri, 04 Dec 2026 14:30:00 GMT'],
  ['Via', 'both', 'The proxies the message passed through.', '1.1 cdn.example.net', 'proxy'],
];

const REQUEST: Row[] = [
  ['Host', 'request', 'The domain (and port) the request is for. Required in HTTP/1.1, since one server hosts many sites.', 'example.com', 'domain'],
  ['User-Agent', 'request', 'Which browser or program is asking, and on what system.', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36', 'browser ua'],
  ['Accept', 'request', 'The formats the client can read, in order of preference.', 'application/json, text/plain;q=0.9', 'content negotiation'],
  ['Accept-Encoding', 'request', 'The compressions the client can undo.', 'gzip, deflate, br, zstd', 'compression'],
  ['Accept-Language', 'request', 'The languages the visitor prefers. Sites use it to pick a translation.', 'en-GB,en;q=0.9,fr;q=0.8', 'locale'],
  ['Authorization', 'request', 'Credentials for the server: a bearer token, or a Base64 user and password for Basic auth (Base64 is not encryption).', 'Bearer eyJhbGciOiJIUzI1NiJ9...', 'auth token bearer basic jwt'],
  ['Cookie', 'request', 'The cookies the browser stored for this site, sent back with each request.', 'session=abc123; theme=dark', 'session'],
  ['Referer', 'request', 'The page the visitor came from. Yes, it is misspelled in the standard.', 'https://example.com/pricing', 'referrer'],
  ['Origin', 'request', 'The site a request comes from, sent with CORS and POST requests. Servers use it to block other sites.', 'https://app.example.com', 'cors'],
  ['If-None-Match', 'request', 'Send the body only if its ETag differs from this one; otherwise the answer is 304 Not Modified.', '"33a64df5"', 'cache etag conditional'],
  ['If-Modified-Since', 'request', 'Send the body only if it changed after this date; otherwise 304 Not Modified.', 'Wed, 02 Dec 2026 08:00:00 GMT', 'cache conditional'],
  ['If-Match', 'request', 'Do this only if the resource still has this ETag. Stops one edit overwriting another (else 412).', '"33a64df5"', 'etag conditional concurrency'],
  ['Range', 'request', 'Ask for part of a file, in bytes. Used for video seeking and resumed downloads; the answer is 206.', 'bytes=0-1023', 'partial resume'],
  ['Expect', 'request', 'Ask the server to confirm with 100 Continue before the body is sent.', '100-continue'],
  ['Upgrade', 'both', 'Ask to switch protocol on this connection, almost always to WebSocket (the answer is 101).', 'websocket'],
  ['Sec-Fetch-Site', 'request', 'Set by the browser: whether the request comes from the same site, another site, or none (typed in). Servers use it to refuse cross-site requests.', 'same-origin', 'fetch metadata csrf'],
  ['Sec-Fetch-Mode', 'request', 'Set by the browser: what kind of request this is, such as navigate, cors or no-cors.', 'navigate', 'fetch metadata'],
  ['Sec-CH-UA', 'request', 'Client hint: the browser brand and major version, a tidier alternative to User-Agent.', '"Chromium";v="131", "Google Chrome";v="131"', 'client hints user agent'],
  ['X-Forwarded-For', 'request', 'The visitor\'s IP address, added by a proxy or load balancer. Easy to fake unless your own proxy sets it.', '203.0.113.7, 10.0.0.2', 'ip proxy client'],
  ['X-Forwarded-Proto', 'request', 'Whether the visitor used http or https before the proxy.', 'https', 'proxy'],
  ['Forwarded', 'request', 'The standard form of the X-Forwarded-* headers.', 'for=203.0.113.7;proto=https;host=example.com', 'proxy'],
  ['Access-Control-Request-Method', 'request', 'Sent by the browser in a CORS preflight: the method the real request will use.', 'PUT', 'cors preflight'],
  ['Access-Control-Request-Headers', 'request', 'Sent in a CORS preflight: the headers the real request will carry.', 'content-type, authorization', 'cors preflight'],
];

const RESPONSE: Row[] = [
  ['Location', 'response', 'Where to go next: the target of a 3xx redirect, or the new resource after 201 Created.', 'https://example.com/new-page', 'redirect'],
  ['Set-Cookie', 'response', 'Asks the browser to store a cookie. Add HttpOnly, Secure and SameSite to keep it safe.', 'session=abc123; HttpOnly; Secure; SameSite=Lax; Path=/', 'session cookie'],
  ['ETag', 'response', 'A fingerprint of this version of the resource. The browser sends it back in If-None-Match.', '"33a64df5"', 'cache version'],
  ['Last-Modified', 'response', 'When the resource last changed. The browser sends it back in If-Modified-Since.', 'Wed, 02 Dec 2026 08:00:00 GMT', 'cache'],
  ['Expires', 'response', 'An old way to say when the cached copy goes stale. Cache-Control max-age wins over it.', 'Sat, 05 Dec 2026 14:30:00 GMT', 'cache'],
  ['Age', 'response', 'How many seconds the response has sat in a cache.', '3600', 'cache cdn'],
  ['Vary', 'response', 'Which request headers change the response, so caches keep separate copies.', 'Accept-Encoding, Accept-Language', 'cache'],
  ['Retry-After', 'response', 'How long to wait before trying again, after 429 or 503. Seconds or a date.', '120', 'rate limit'],
  ['Allow', 'response', 'The methods this URL supports. Sent with 405 Method Not Allowed.', 'GET, HEAD, POST'],
  ['Accept-Ranges', 'response', 'Says the server can send parts of the file with Range.', 'bytes'],
  ['Content-Range', 'response', 'Which part of the file this 206 answer holds, out of the total.', 'bytes 0-1023/146515', 'partial'],
  ['WWW-Authenticate', 'response', 'Sent with 401: how to log in, such as Basic or Bearer.', 'Bearer realm="api"', 'auth'],
  ['Server', 'response', 'The server software. Many sites hide or shorten it, since it helps attackers.', 'nginx'],
  ['Link', 'response', 'Related resources, such as a preload hint or the next page of an API result.', '</style.css>; rel=preload; as=style', 'preload pagination'],
  ['Access-Control-Allow-Origin', 'response', 'Which other site may read this response from JavaScript (CORS). "*" means any site, but then without cookies.', 'https://app.example.com', 'cors'],
  ['Access-Control-Allow-Methods', 'response', 'The methods allowed in cross-site requests, in answer to a preflight.', 'GET, POST, PUT, DELETE', 'cors preflight'],
  ['Access-Control-Allow-Headers', 'response', 'The request headers allowed in cross-site requests.', 'Content-Type, Authorization', 'cors preflight'],
  ['Access-Control-Allow-Credentials', 'response', 'Lets cross-site requests send and receive cookies. Not allowed together with Allow-Origin "*".', 'true', 'cors cookies'],
  ['Access-Control-Expose-Headers', 'response', 'Response headers that JavaScript on another site may read.', 'X-Request-Id', 'cors'],
  ['Access-Control-Max-Age', 'response', 'How many seconds the browser may remember a preflight answer.', '86400', 'cors preflight'],
];

const SECURITY: Row[] = [
  ['Content-Security-Policy', 'response', 'Lists where scripts, styles, images and frames may load from. The strongest defence against cross-site scripting (XSS).', "default-src 'self'; img-src 'self' data:; frame-ancestors 'none'", 'csp xss'],
  ['Strict-Transport-Security', 'response', 'Tells the browser to use HTTPS only for this site for the given time, even if someone types http://. Known as HSTS.', 'max-age=63072000; includeSubDomains; preload', 'hsts https'],
  ['X-Content-Type-Options', 'response', 'Stops the browser guessing a file\'s type, so an upload cannot be run as a script. Its only value is nosniff.', 'nosniff', 'mime sniffing'],
  ['Referrer-Policy', 'response', 'How much of the current URL is sent as Referer to other sites.', 'strict-origin-when-cross-origin', 'referer privacy'],
  ['Permissions-Policy', 'response', 'Turns browser features such as camera, microphone or location on or off for the page and its frames.', 'camera=(), microphone=(), geolocation=()', 'feature policy'],
  ['X-Frame-Options', 'response', 'Stops other sites showing this page in a frame (clickjacking). CSP frame-ancestors is the modern way.', 'DENY', 'clickjacking iframe'],
  ['Cross-Origin-Opener-Policy', 'response', 'Keeps pages from other sites that you open, or that open you, out of your window\'s process. Known as COOP.', 'same-origin', 'coop isolation'],
  ['Cross-Origin-Embedder-Policy', 'response', 'Only loads resources from other sites that opt in. With COOP it unlocks SharedArrayBuffer. Known as COEP.', 'require-corp', 'coep isolation sharedarraybuffer'],
  ['Cross-Origin-Resource-Policy', 'response', 'Says which sites may embed this resource, such as an image or a script. Known as CORP.', 'same-site', 'corp'],
];

const SECURITY_NAMES = new Set(SECURITY.map((r) => r[0]));

/** Listed in these groups, in this order; a header's side is said on its card. */
const LISTS: [group: string, rows: Row[]][] = [
  ['General headers', GENERAL],
  ['Request headers', REQUEST],
  ['Response headers', RESPONSE],
  ['Security headers', SECURITY],
];

const GROUP_OF = new Map(LISTS.flatMap(([g, rows]) => rows.map((r) => [r[0], g] as const)));

export const HTTP_HEADER_DEFS: readonly HeaderDef[] = LISTS.flatMap(([, rows]) => rows).map(
  ([name, side, text, example, keywords]) => ({ name, side, text, example, keywords, security: SECURITY_NAMES.has(name) }),
);

const SIDE_LABEL: Record<HeaderSide, string> = {
  request: 'Request header',
  response: 'Response header',
  both: 'Request and response header',
};

export const HTTP_HEADERS: readonly RefEntry[] = HTTP_HEADER_DEFS.map((h) => ({
  id: h.name.toLowerCase(),
  code: h.name,
  title: h.security ? `${SIDE_LABEL[h.side]} · security` : SIDE_LABEL[h.side],
  text: h.text,
  group: GROUP_OF.get(h.name),
  copy: `${h.name}: ${h.example}`,
  keywords: [h.keywords ?? '', h.security ? 'security' : ''].join(' '),
  details: [{ label: 'Example', value: `${h.name}: ${h.example}`, mono: true }],
}));
