import { describe, it, expect } from 'vitest';
import { sanitizeHar, isSensitiveName, HarError, DEFAULT_RULES, ALL_RULES, MASK } from './sanitize';

const JWT = 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiI0MiJ9.c2lnbmF0dXJlLXZhbHVl';

function fixture() {
  return {
    log: {
      version: '1.2',
      creator: { name: 'WebInspector', version: '537.36' },
      pages: [{ id: 'page_1', title: 'https://shop.example.com/' }],
      entries: [
        {
          startedDateTime: '2026-12-08T10:00:00.000Z',
          time: 42,
          request: {
            method: 'POST',
            url: 'https://api.example.com/search?q=shoes&access_token=abc123#id_token=xyz',
            headers: [
              { name: 'Authorization', value: 'Bearer abc123' },
              { name: 'Cookie', value: 'sid=s1; theme=dark' },
              { name: 'Accept', value: 'application/json' },
              { name: 'X-Request-Id', value: JWT },
            ],
            cookies: [
              { name: 'sid', value: 's1' },
              { name: 'theme', value: 'dark' },
            ],
            queryString: [
              { name: 'q', value: 'shoes' },
              { name: 'access_token', value: 'abc123' },
            ],
            postData: {
              mimeType: 'application/x-www-form-urlencoded',
              text: 'user=jane&password=hunter2',
              params: [
                { name: 'user', value: 'jane' },
                { name: 'password', value: 'hunter2' },
              ],
            },
          },
          response: {
            status: 302,
            headers: [
              { name: 'Set-Cookie', value: 'sid=s2; HttpOnly' },
              { name: 'Content-Type', value: 'application/json' },
              { name: 'Location', value: 'https://app.example.com/cb?code=oauth-code&next=%2Fhome' },
            ],
            cookies: [{ name: 'sid', value: 's2', httpOnly: true }],
            content: {
              size: 60,
              mimeType: 'application/json; charset=utf-8',
              text: '{"user":{"name":"Jane","email":"jane@example.com","apiKey":"k1"},"items":[1,2]}',
            },
            redirectURL: 'https://app.example.com/cb?code=oauth-code&next=%2Fhome',
          },
          timings: { send: 1, wait: 40, receive: 1 },
        },
      ],
    },
  };
}

const run = (input: unknown, rules = DEFAULT_RULES, values: string[] = []) => {
  const r = sanitizeHar(JSON.stringify(input), { rules, values });
  return { ...r, har: JSON.parse(r.text) as ReturnType<typeof fixture> };
};

describe('isSensitiveName', () => {
  it('flags names that hold secrets, in any spelling', () => {
    for (const n of [
      'Authorization',
      'Proxy-Authorization',
      'x-api-key',
      'X-Auth-Token',
      'accessToken',
      'access_token',
      'refresh_token',
      'client_secret',
      'sessionid',
      'csrftoken',
      'X-XSRF-TOKEN',
      'password',
      'code',
      'sig',
      'X-Amz-Security-Token',
      'x-goog-api-key',
    ])
      expect(isSensitiveName(n), n).toBe(true);
  });

  it('leaves ordinary names alone, including ones that only contain a secret word', () => {
    for (const n of ['author', 'keyword', 'monkey', 'Content-Type', 'Accept', 'User-Agent', 'signal', 'codec', 'postcode', 'q', 'next'])
      expect(isSensitiveName(n), n).toBe(false);
  });
});

describe('sanitizeHar', () => {
  it('redacts cookies, auth headers, secret fields and JWTs, and keeps everything else', () => {
    const { har } = run(fixture());
    const e = har.log.entries[0]!;
    expect(e.request.headers).toEqual([
      { name: 'Authorization', value: MASK },
      { name: 'Cookie', value: MASK },
      { name: 'Accept', value: 'application/json' },
      { name: 'X-Request-Id', value: MASK },
    ]);
    expect(e.request.cookies).toEqual([
      { name: 'sid', value: MASK },
      { name: 'theme', value: MASK },
    ]);
    expect(e.request.url).toBe(`https://api.example.com/search?q=shoes&access_token=${MASK}#id_token=${MASK}`);
    expect(e.request.queryString).toEqual([
      { name: 'q', value: 'shoes' },
      { name: 'access_token', value: MASK },
    ]);
    expect(e.request.postData.text).toBe(`user=jane&password=${MASK}`);
    expect(e.request.postData.params).toEqual([
      { name: 'user', value: 'jane' },
      { name: 'password', value: MASK },
    ]);
    expect(e.response.headers).toEqual([
      { name: 'Set-Cookie', value: MASK },
      { name: 'Content-Type', value: 'application/json' },
      { name: 'Location', value: `https://app.example.com/cb?code=${MASK}&next=%2Fhome` },
    ]);
    expect(e.response.cookies).toEqual([{ name: 'sid', value: MASK, httpOnly: true }]);
    expect(e.response.redirectURL).toBe(`https://app.example.com/cb?code=${MASK}&next=%2Fhome`);
    expect(JSON.parse(e.response.content.text)).toEqual({
      user: { name: 'Jane', email: 'jane@example.com', apiKey: MASK },
      items: [1, 2],
    });
    expect(e.timings).toEqual({ send: 1, wait: 40, receive: 1 });
    expect(har.log.creator).toEqual({ name: 'WebInspector', version: '537.36' });
  });

  it('reports what it removed by name, never by value, in the order first seen', () => {
    const r = run(fixture());
    expect(r.found).toEqual([
      { kind: 'header', name: 'authorization', count: 1 },
      { kind: 'header', name: 'cookie', count: 1 },
      { kind: 'cookie', name: 'sid', count: 2 },
      { kind: 'cookie', name: 'theme', count: 1 },
      { kind: 'field', name: 'access_token', count: 2 },
      { kind: 'field', name: 'id_token', count: 1 },
      { kind: 'field', name: 'password', count: 2 },
      { kind: 'header', name: 'set-cookie', count: 1 },
      { kind: 'field', name: 'code', count: 2 },
      { kind: 'field', name: 'apiKey', count: 1 },
      { kind: 'jwt', name: '', count: 1 },
    ]);
    expect(r.total).toBe(15);
    expect(r.entries).toBe(1);
    expect(r.text).not.toContain('hunter2');
    expect(r.text).not.toContain('abc123');
    expect(r.text).not.toContain(JWT);
  });

  it('adds up repeats across entries', () => {
    const h = fixture();
    h.log.entries.push(fixture().log.entries[0]!);
    const r = run(h);
    expect(r.found.find((f) => f.name === 'authorization')).toEqual({ kind: 'header', name: 'authorization', count: 2 });
    expect(r.entries).toBe(2);
  });

  it('only applies the rules asked for', () => {
    const r = run(fixture(), ['cookies']);
    const e = r.har.log.entries[0]!;
    expect(e.request.headers[0]).toEqual({ name: 'Authorization', value: 'Bearer abc123' });
    expect(e.request.headers[1]).toEqual({ name: 'Cookie', value: MASK });
    expect(e.request.url).toContain('access_token=abc123');
    expect(e.request.headers[3]!.value).toBe(JWT);
    expect(r.found.every((f) => f.kind === 'cookie' || f.name === 'cookie' || f.name === 'set-cookie')).toBe(true);
  });

  it('changes nothing with no rules and no values', () => {
    const r = run(fixture(), []);
    expect(r.har).toEqual(fixture());
    expect(r.total).toBe(0);
  });

  it('finds a JWT inside any text, including an HTML body', () => {
    const h = fixture();
    h.log.entries[0]!.response.content = { size: 10, mimeType: 'text/html', text: `<script>window.t="${JWT}"</script>` };
    const r = run(h, ['jwt']);
    expect(r.har.log.entries[0]!.response.content.text).toBe(`<script>window.t="${MASK}"</script>`);
  });

  it('removes every response body when asked, keeping the size and type', () => {
    const r = run(fixture(), ['bodies']);
    const c = r.har.log.entries[0]!.response.content as Record<string, unknown>;
    expect(c).toEqual({ size: 60, mimeType: 'application/json; charset=utf-8' });
    expect(r.found).toEqual([{ kind: 'body', name: '', count: 1 }]);
  });

  it('replaces values the user lists, anywhere, ignoring capitals', () => {
    const r = run(fixture(), [], ['JANE@example.com', ' ', 'ja']);
    expect(r.har.log.entries[0]!.response.content.text).toContain(`"email":"${MASK}"`);
    expect(r.found).toEqual([{ kind: 'value', name: 'JANE@example.com', count: 1 }]);
  });

  it('keeps an untouched JSON body byte for byte', () => {
    const h = fixture();
    h.log.entries[0]!.response.content.text = '{\n  "ok": true\n}';
    expect(run(h).har.log.entries[0]!.response.content.text).toBe('{\n  "ok": true\n}');
  });

  it('leaves a base64 body alone unless bodies are removed', () => {
    const h = fixture();
    const content = { size: 3, mimeType: 'application/json', text: 'eyJ0b2tlbiI6MX0=', encoding: 'base64' };
    h.log.entries[0]!.response.content = content as typeof h.log.entries[0]['response']['content'];
    expect(run(h).har.log.entries[0]!.response.content).toEqual(content);
  });

  it('copes with entries that leave optional parts out', () => {
    const r = run({ log: { entries: [{ request: { url: 'https://a.example/?token=t' }, response: {} }] } });
    expect(r.har.log.entries[0]!.request.url).toBe(`https://a.example/?token=${MASK}`);
  });

  it('says plainly when the file is not a HAR', () => {
    expect(() => sanitizeHar('not json', { rules: ALL_RULES, values: [] })).toThrow(HarError);
    expect(() => sanitizeHar('not json', { rules: ALL_RULES, values: [] })).toThrow(/not valid JSON/);
    expect(() => sanitizeHar('{"foo":1}', { rules: ALL_RULES, values: [] })).toThrow(/no log\.entries/);
  });
});
