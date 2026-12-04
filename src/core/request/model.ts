/**
 * One HTTP request, as the request tools see it: the form in the code
 * generator, a parsed cURL command and the HTTP client all produce and consume
 * this, so a request means the same thing on all three pages.
 */
import { encodeBase64 } from '../text/base64';

export interface Header {
  name: string;
  value: string;
}

export interface RequestModel {
  method: string;
  url: string;
  headers: Header[];
  /** The body exactly as sent. Empty means no body. */
  body: string;
  /** HTTP Basic credentials, kept apart from the headers because most targets have their own way to say them. */
  auth: { user: string; password: string } | null;
}

export const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'] as const;

export function emptyRequest(): RequestModel {
  return { method: 'GET', url: '', headers: [], body: '', auth: null };
}

/** The Authorization header value for Basic credentials, UTF-8 encoded as servers expect (RFC 7617). */
export function basicAuthValue(auth: { user: string; password: string }): string {
  return `Basic ${encodeBase64(`${auth.user}:${auth.password}`)}`;
}

export function hasHeader(headers: readonly Header[], name: string): boolean {
  const lower = name.toLowerCase();
  return headers.some((h) => h.name.toLowerCase() === lower);
}

/** Headers worth sending: rows with a name. A blank row in a form is not a header. */
export function usableHeaders(headers: readonly Header[]): Header[] {
  return headers.filter((h) => h.name.trim() !== '').map((h) => ({ name: h.name.trim(), value: h.value }));
}
