import { describe, it, expect } from 'vitest';
import { parseCurl, CurlParseError } from './curl';

describe('parseCurl', () => {
  it('reads a plain GET', () => {
    const { request, warnings } = parseCurl('curl https://api.example.com/items?page=2');
    expect(request).toEqual({
      method: 'GET',
      url: 'https://api.example.com/items?page=2',
      headers: [],
      body: '',
      auth: null,
    });
    expect(warnings).toEqual([]);
  });

  it('reads -X, -H and --data-raw, and keeps the header order', () => {
    const { request } = parseCurl(
      `curl -X PUT 'https://x.test/a' -H 'Content-Type: application/json' -H "Accept:  text/plain" --data-raw '{"a":1}'`,
    );
    expect(request.method).toBe('PUT');
    expect(request.headers).toEqual([
      { name: 'Content-Type', value: 'application/json' },
      { name: 'Accept', value: 'text/plain' },
    ]);
    expect(request.body).toBe('{"a":1}');
  });

  it('makes -d a form POST, as curl does, and joins repeated -d with &', () => {
    const { request } = parseCurl(`curl https://x.test -d a=1 -d 'b=two words'`);
    expect(request.method).toBe('POST');
    expect(request.body).toBe('a=1&b=two words');
    expect(request.headers).toEqual([{ name: 'Content-Type', value: 'application/x-www-form-urlencoded' }]);
  });

  it('does not add a form Content-Type when one was given', () => {
    const { request } = parseCurl(`curl https://x.test -H 'content-type: text/csv' -d 'a,b'`);
    expect(request.headers).toEqual([{ name: 'content-type', value: 'text/csv' }]);
  });

  it('reads --json as a JSON POST with JSON accepted', () => {
    const { request } = parseCurl(`curl --json '{"x":true}' https://x.test`);
    expect(request.method).toBe('POST');
    expect(request.body).toBe('{"x":true}');
    expect(request.headers).toEqual([
      { name: 'Content-Type', value: 'application/json' },
      { name: 'Accept', value: 'application/json' },
    ]);
  });

  it('reads -u as Basic credentials, and an empty password when there is no colon', () => {
    expect(parseCurl('curl -u alice:s3:cret https://x.test').request.auth).toEqual({ user: 'alice', password: 's3:cret' });
    const noPass = parseCurl('curl -u alice https://x.test');
    expect(noPass.request.auth).toEqual({ user: 'alice', password: '' });
    expect(noPass.warnings.join(' ')).toMatch(/asks for the password/);
  });

  it('url-encodes --data-urlencode values, keeping the name', () => {
    const { request } = parseCurl(`curl https://x.test --data-urlencode 'q=a b&c' --data-urlencode '=é'`);
    expect(request.body).toBe('q=a%20b%26c&%C3%A9');
  });

  it('moves the data into the query string with -G', () => {
    const { request } = parseCurl(`curl -G https://x.test/s?x=1 -d q=cats -d n=2`);
    expect(request.method).toBe('GET');
    expect(request.url).toBe('https://x.test/s?x=1&q=cats&n=2');
    expect(request.body).toBe('');
    expect(request.headers).toEqual([]);
  });

  it('turns -A, -e and -b into the headers they set', () => {
    const { request } = parseCurl(`curl https://x.test -A 'Bot/1' -e https://ref.test -b 'a=1; b=2'`);
    expect(request.headers).toEqual([
      { name: 'User-Agent', value: 'Bot/1' },
      { name: 'Referer', value: 'https://ref.test' },
      { name: 'Cookie', value: 'a=1; b=2' },
    ]);
  });

  it('reads -I as HEAD', () => {
    expect(parseCurl('curl -I https://x.test').request.method).toBe('HEAD');
  });

  it('reads stuck-together short options and values', () => {
    const { request } = parseCurl(`curl -sSL -XPOST -H'X-A: 1' https://x.test`);
    expect(request.method).toBe('POST');
    expect(request.headers).toEqual([{ name: 'X-A', value: '1' }]);
  });

  it('accepts --url, --request and --header long forms', () => {
    const { request } = parseCurl(`curl --request DELETE --header 'X: y' --url https://x.test/1`);
    expect(request).toMatchObject({ method: 'DELETE', url: 'https://x.test/1', headers: [{ name: 'X', value: 'y' }] });
  });

  it('reads a multi-line "Copy as cURL" from a browser', () => {
    const pasted = [
      "curl 'https://api.test/v1/items' \\",
      "  -H 'accept: application/json' \\",
      "  -H 'content-type: application/json' \\",
      "  --data-raw $'{\"name\":\"caf\\u00e9\"}' \\",
      '  --compressed',
    ].join('\n');
    const { request, warnings } = parseCurl(pasted);
    expect(request.method).toBe('POST');
    expect(request.body).toBe('{"name":"café"}');
    expect(request.headers).toHaveLength(2);
    expect(warnings).toEqual([]);
  });

  it('allows a leading $ prompt', () => {
    expect(parseCurl('$ curl https://x.test').request.url).toBe('https://x.test');
  });

  it('warns about what it cannot carry over, and ignores flags that change nothing', () => {
    const { warnings } = parseCurl(`curl -k -o out.json -d @body.json -F file=@a.png --frobnicate https://x.test`);
    const all = warnings.join('\n');
    expect(all).toMatch(/-o/);
    expect(all).toMatch(/@body\.json/);
    expect(all).toMatch(/-F/);
    expect(all).toMatch(/--frobnicate/);
    expect(all).not.toMatch(/-k\b/);
  });

  it('refuses text that is not a curl command', () => {
    expect(() => parseCurl('wget https://x.test')).toThrow(CurlParseError);
    expect(() => parseCurl('')).toThrow(/Paste a command that starts with curl/);
  });

  it('refuses a command with no URL', () => {
    expect(() => parseCurl('curl -X POST')).toThrow(/no URL/);
  });

  it('explains a Windows cmd copy instead of misreading it', () => {
    expect(() => parseCurl('curl ^"https://x.test^" ^\n  -H ^"a: b^"')).toThrow(/Windows/);
  });

  it('reports an option that is missing its value', () => {
    expect(() => parseCurl('curl https://x.test -H')).toThrow(/-H needs a value/);
  });
});
