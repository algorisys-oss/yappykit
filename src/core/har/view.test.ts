import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { BODY_LIMIT, classify, readHar, summarise, filterRows, sortRows, type HarRow } from './view';

const har = (entries: unknown[], extra: Record<string, unknown> = {}) => JSON.stringify({ log: { version: '1.2', creator: { name: 't' }, entries, ...extra } });

const entry = (o: { url: string; start: string; time: number; status?: number; mime?: string; size?: number; method?: string; body?: string; transfer?: number }) => ({
  startedDateTime: o.start,
  time: o.time,
  request: { method: o.method ?? 'GET', url: o.url, httpVersion: 'HTTP/2', headers: [{ name: 'Cookie', value: 'sid=abc' }], queryString: [], headersSize: -1, bodySize: 0 },
  response: {
    status: o.status ?? 200,
    statusText: '',
    httpVersion: 'HTTP/2',
    headers: [{ name: 'content-type', value: o.mime ?? 'text/html' }],
    content: { size: o.size ?? 100, mimeType: o.mime ?? 'text/html', ...(o.body !== undefined ? { text: o.body } : {}) },
    headersSize: -1,
    bodySize: o.size ?? 100,
    ...(o.transfer !== undefined ? { _transferSize: o.transfer } : {}),
  },
  timings: { blocked: 1, dns: -1, connect: -1, ssl: -1, send: 1, wait: o.time - 3, receive: 1 },
});

describe('classify', () => {
  it('sorts requests into the groups DevTools uses, by type first and extension second', () => {
    expect(classify('application/javascript', 'https://a/x')).toBe('js');
    expect(classify('text/css', 'https://a/x')).toBe('css');
    expect(classify('image/webp', 'https://a/x')).toBe('img');
    expect(classify('font/woff2', 'https://a/x')).toBe('font');
    expect(classify('application/json', 'https://a/api')).toBe('fetch');
    expect(classify('text/html', 'https://a/')).toBe('doc');
    expect(classify('video/mp4', 'https://a/v')).toBe('media');
    expect(classify('', 'https://a/app.js?v=2')).toBe('js');
    expect(classify('application/octet-stream', 'https://a/f.woff2')).toBe('font');
    expect(classify('', 'https://a/blob')).toBe('other');
  });
});

describe('readHar', () => {
  const text = har([
    entry({ url: 'https://shop.example/', start: '2026-01-01T10:00:00.000Z', time: 120, mime: 'text/html', size: 5000 }),
    entry({ url: 'https://cdn.example/app.js?v=1', start: '2026-01-01T10:00:00.100Z', time: 300, mime: 'application/javascript', size: 200_000, transfer: 60_000 }),
    entry({ url: 'https://api.example/cart', start: '2026-01-01T10:00:00.500Z', time: 900, status: 500, mime: 'application/json', size: 40, method: 'POST', body: '{"error":"x"}' }),
    entry({ url: 'https://api.example/gone', start: '2026-01-01T10:00:00.050Z', time: 0, status: 0, mime: '', size: 0 }),
  ]);

  it('gives one row per entry, timed from the first request', () => {
    const r = readHar(text);
    expect(r.rows).toHaveLength(4);
    const cart = r.rows.find((x) => x.path === '/cart')!;
    expect(cart.method).toBe('POST');
    expect(cart.host).toBe('api.example');
    expect(cart.offset).toBe(500);
    expect(cart.type).toBe('fetch');
    expect(cart.failed).toBe(true);
    expect(r.rows.find((x) => x.path === '/gone')!.failed).toBe(true);
  });

  it('counts bytes on the wire when the browser recorded them, else the body size', () => {
    const r = readHar(text);
    expect(r.rows.find((x) => x.path === '/app.js')!.size).toBe(60_000);
    expect(r.rows.find((x) => x.path === '/')!.size).toBe(5000);
  });

  it('keeps headers and bodies for the detail view, cutting long bodies', () => {
    const long = har([entry({ url: 'https://a.example/big', start: '2026-01-01T10:00:00.000Z', time: 1, body: 'x'.repeat(BODY_LIMIT + 10) })]);
    const row = readHar(long).rows[0]!;
    expect(row.response.body!.text).toHaveLength(BODY_LIMIT);
    expect(row.response.body!.cut).toBe(true);
    expect(row.request.headers).toEqual([{ name: 'Cookie', value: 'sid=abc' }]);
  });

  it('decodes a base64 text body and leaves a binary one described, not dumped', () => {
    const b64 = har([
      { ...entry({ url: 'https://a.example/t', start: '2026-01-01T10:00:00.000Z', time: 1, mime: 'application/json' }), response: { ...entry({ url: '', start: '', time: 1 }).response, content: { size: 7, mimeType: 'application/json', text: btoa('{"a":1}'), encoding: 'base64' } } },
      { ...entry({ url: 'https://a.example/i.png', start: '2026-01-01T10:00:00.000Z', time: 1, mime: 'image/png' }), response: { ...entry({ url: '', start: '', time: 1 }).response, content: { size: 3, mimeType: 'image/png', text: 'iVBO', encoding: 'base64' } } },
    ]);
    const [t, i] = readHar(b64).rows;
    expect(t!.response.body!.text).toBe('{"a":1}');
    expect(i!.response.body).toEqual({ text: '', cut: false, binary: true });
  });

  it('counts the headers that would leak a session if the file were shared', () => {
    expect(readHar(text).secrets).toBe(4);
  });

  it('refuses a file that is not a HAR, in plain words', () => {
    expect(() => readHar('nope')).toThrow(/not valid JSON/);
    expect(() => readHar('{"log":{}}')).toThrow(/log.entries/);
  });

  it('reads the HAR fixture the sanitizer tests use', () => {
    const fixture = readFileSync(resolve(process.cwd(), 'tests/e2e/fixtures/sample.har'), 'utf8');
    expect(readHar(fixture).rows.length).toBeGreaterThan(0);
  });
});

describe('summarise, filterRows, sortRows', () => {
  const rows = readHar(
    har([
      entry({ url: 'https://a.example/', start: '2026-01-01T10:00:00.000Z', time: 100, size: 1000 }),
      entry({ url: 'https://a.example/a.js', start: '2026-01-01T10:00:00.200Z', time: 1000, mime: 'application/javascript', size: 9000 }),
      entry({ url: 'https://b.example/api', start: '2026-01-01T10:00:00.300Z', time: 50, status: 404, mime: 'application/json', size: 10 }),
    ]),
  ).rows;

  it('totals the requests, the bytes, the failures and the span from first start to last finish', () => {
    expect(summarise(rows)).toEqual({ requests: 3, bytes: 10_010, failed: 1, span: 1200, hosts: 2 });
  });

  it('filters by text, type and failure together', () => {
    expect(filterRows(rows, { text: 'a.example', type: 'all', failedOnly: false }).map((r) => r.path)).toEqual(['/', '/a.js']);
    expect(filterRows(rows, { text: '', type: 'js', failedOnly: false }).map((r) => r.path)).toEqual(['/a.js']);
    expect(filterRows(rows, { text: '', type: 'all', failedOnly: true }).map((r) => r.path)).toEqual(['/api']);
    expect(filterRows(rows, { text: 'API', type: 'all', failedOnly: false }).map((r) => r.path)).toEqual(['/api']);
  });

  it('sorts slowest and largest first, and by start time otherwise', () => {
    const paths = (rs: HarRow[]) => rs.map((r) => r.path);
    expect(paths(sortRows(rows, 'time'))).toEqual(['/a.js', '/', '/api']);
    expect(paths(sortRows(rows, 'size'))).toEqual(['/a.js', '/', '/api']);
    expect(paths(sortRows([...rows].reverse(), 'start'))).toEqual(['/', '/a.js', '/api']);
  });
});
