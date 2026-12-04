import { describe, it, expect, vi } from 'vitest';
import { buildFetch, describeFailure, sendRequest, droppedHeaders, prettyBody } from './send';
import type { RequestModel } from './model';

const req = (over: Partial<RequestModel> = {}): RequestModel => ({
  method: 'GET',
  url: 'https://api.test/items',
  headers: [],
  body: '',
  auth: null,
  ...over,
});

describe('buildFetch', () => {
  it('never sends the visitor’s cookies or this page’s address', () => {
    const { init } = buildFetch(req());
    expect(init.credentials).toBe('omit');
    expect(init.referrerPolicy).toBe('no-referrer');
    expect(init.cache).toBe('no-store');
    expect(init.mode).toBe('cors');
  });

  it('sends the headers, the body and Basic credentials', () => {
    const { init } = buildFetch(
      req({
        method: 'post',
        headers: [{ name: 'Content-Type', value: 'text/plain' }, { name: '  ', value: 'ignored' }],
        body: 'hi',
        auth: { user: 'a', password: 'b' },
      }),
    );
    expect(init.method).toBe('POST');
    expect(init.body).toBe('hi');
    expect(init.headers).toEqual([
      ['Content-Type', 'text/plain'],
      ['Authorization', 'Basic YTpi'],
    ]);
  });

  it('drops a body on GET and HEAD, which fetch refuses, and says so', () => {
    const { init, notes } = buildFetch(req({ body: 'x' }));
    expect(init.body).toBeUndefined();
    expect(notes.join(' ')).toMatch(/GET requests cannot carry a body/);
  });

  it('refuses a URL that is not http or https', () => {
    expect(() => buildFetch(req({ url: 'ftp://x.test' }))).toThrow(/http:\/\/ or https:\/\//);
    expect(() => buildFetch(req({ url: 'not a url' }))).toThrow(/full address/);
  });
});

describe('droppedHeaders', () => {
  it('names the headers a browser will not let a page set', () => {
    expect(
      droppedHeaders([
        { name: 'Cookie', value: 'a=1' },
        { name: 'X-Api-Key', value: 'k' },
        { name: 'host', value: 'x' },
        { name: 'Sec-Fetch-Mode', value: 'x' },
        { name: 'Proxy-Authorization', value: 'x' },
      ]),
    ).toEqual(['Cookie', 'host', 'Sec-Fetch-Mode', 'Proxy-Authorization']);
  });
});

describe('describeFailure', () => {
  it('calls an http:// URL from an https page what it is: blocked mixed content', () => {
    expect(describeFailure({ url: 'http://api.test/', pageProtocol: 'https:', online: true }).kind).toBe('mixed-content');
  });
  it('lets localhost over http through, as browsers do', () => {
    expect(describeFailure({ url: 'http://localhost:3000/', pageProtocol: 'https:', online: true }).kind).toBe('cors-or-network');
  });
  it('says offline when the browser is offline', () => {
    expect(describeFailure({ url: 'https://api.test/', pageProtocol: 'https:', online: false }).kind).toBe('offline');
  });
  it('names CORS first otherwise, because it is the usual cause', () => {
    const f = describeFailure({ url: 'https://api.test/', pageProtocol: 'https:', online: true });
    expect(f.kind).toBe('cors-or-network');
    expect(f.message).toMatch(/CORS/);
  });
});

describe('sendRequest', () => {
  it('returns the status, the readable headers, the body text, its size and the time taken', async () => {
    const fetchImpl = vi.fn(async () =>
      new Response('{"ok":true}', { status: 201, statusText: 'Created', headers: { 'content-type': 'application/json' } }),
    );
    let t = 100;
    const result = await sendRequest(req(), { fetchImpl, now: () => (t += 50), pageProtocol: 'https:', online: true });
    expect(result).toMatchObject({
      ok: true,
      status: 201,
      statusText: 'Created',
      headers: [['content-type', 'application/json']],
      text: '{"ok":true}',
      bytes: 11,
      ms: 50,
      binary: false,
    });
    expect(fetchImpl).toHaveBeenCalledWith('https://api.test/items', expect.objectContaining({ method: 'GET' }));
  });

  it('reports bytes that are not text as binary rather than printing them', async () => {
    const fetchImpl = async () => new Response(new Uint8Array([0xff, 0xfe, 0x00, 0x81]));
    const result = await sendRequest(req(), { fetchImpl, now: () => 0, pageProtocol: 'https:', online: true });
    expect(result).toMatchObject({ ok: true, binary: true, bytes: 4, text: '' });
  });

  it('turns a fetch TypeError into an explanation', async () => {
    const fetchImpl = async () => {
      throw new TypeError('Failed to fetch');
    };
    const result = await sendRequest(req(), { fetchImpl, now: () => 0, pageProtocol: 'https:', online: true });
    expect(result).toMatchObject({ ok: false, kind: 'cors-or-network' });
  });

  it('reports a stopped request as stopped', async () => {
    const fetchImpl = async () => {
      throw new DOMException('The user aborted a request.', 'AbortError');
    };
    const result = await sendRequest(req(), { fetchImpl, now: () => 0, pageProtocol: 'https:', online: true });
    expect(result).toMatchObject({ ok: false, kind: 'aborted' });
  });

  it('reports a bad URL before sending anything', async () => {
    const fetchImpl = vi.fn();
    const result = await sendRequest(req({ url: '' }), { fetchImpl, now: () => 0, pageProtocol: 'https:', online: true });
    expect(result).toMatchObject({ ok: false, kind: 'invalid' });
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});

describe('prettyBody', () => {
  it('indents JSON and leaves anything else alone', () => {
    expect(prettyBody('{"a":[1,2]}', 'application/json')).toBe('{\n  "a": [\n    1,\n    2\n  ]\n}');
    expect(prettyBody('{"a":1}', 'text/plain')).toBe('{"a":1}');
    expect(prettyBody('{oops', 'application/json')).toBe('{oops');
    expect(prettyBody('[1]', 'application/problem+json; charset=utf-8')).toBe('[\n  1\n]');
  });
});
