import { describe, it, expect } from 'vitest';
import { generate, TARGETS, shellQuote, jsString, pyString, goString, phpString } from './generate';
import type { RequestModel } from './model';
import { parseCurl } from './curl';

const post: RequestModel = {
  method: 'POST',
  url: 'https://api.example.com/items',
  headers: [
    { name: 'Content-Type', value: 'application/json' },
    { name: 'X-Note', value: "it's" },
  ],
  body: '{"name":"café"}',
  auth: null,
};

const get: RequestModel = { method: 'GET', url: 'https://api.example.com/items?q=1', headers: [], body: '', auth: null };

describe('quoting', () => {
  it('quotes for a POSIX shell', () => {
    expect(shellQuote("it's")).toBe(`'it'\\''s'`);
    expect(shellQuote('plain')).toBe(`'plain'`);
  });
  it('quotes for JavaScript, escaping line breaks and the separators JSON allows but old JS does not', () => {
    expect(jsString("a'b\\c\n\u2028")).toBe(`'a\\'b\\\\c\\n\\u2028'`);
  });
  it('quotes for Python', () => {
    expect(pyString("a'b\\c\n\t")).toBe(`'a\\'b\\\\c\\n\\t'`);
  });
  it('quotes for Go', () => {
    expect(goString('say "hi"\\\n')).toBe(`"say \\"hi\\"\\\\\\n"`);
  });
  it('quotes for PHP, where only \\\\ and \\\' are escapes', () => {
    expect(phpString("a'b\\c\nd")).toBe(`'a\\'b\\\\c\nd'`);
  });
});

describe('generate', () => {
  it('offers the seven targets', () => {
    expect(TARGETS.map((t) => t.id)).toEqual(['curl', 'fetch', 'axios', 'httpie', 'python', 'go', 'php']);
  });

  it('writes cURL, leaving out -X when the body already implies POST', () => {
    expect(generate(post, 'curl')).toBe(
      [
        `curl 'https://api.example.com/items' \\`,
        `  -H 'Content-Type: application/json' \\`,
        `  -H 'X-Note: it'\\''s' \\`,
        `  --data-raw '{"name":"café"}'`,
      ].join('\n'),
    );
    expect(generate(get, 'curl')).toBe(`curl 'https://api.example.com/items?q=1'`);
  });

  it('writes --head for HEAD, because curl -X HEAD waits for a body that never comes', () => {
    expect(generate({ ...get, method: 'HEAD' }, 'curl')).toBe(`curl --head 'https://api.example.com/items?q=1'`);
  });

  it('writes -X for a method the body does not imply', () => {
    expect(generate({ ...get, method: 'DELETE' }, 'curl')).toBe(`curl -X DELETE 'https://api.example.com/items?q=1'`);
  });

  it('writes fetch', () => {
    expect(generate(post, 'fetch')).toBe(
      [
        `const response = await fetch('https://api.example.com/items', {`,
        `  method: 'POST',`,
        `  headers: {`,
        `    'Content-Type': 'application/json',`,
        `    'X-Note': 'it\\'s',`,
        `  },`,
        `  body: '{"name":"café"}',`,
        `});`,
        ``,
        `console.log(response.status);`,
        `console.log(await response.text());`,
      ].join('\n'),
    );
  });

  it('writes a bare fetch for a plain GET', () => {
    expect(generate(get, 'fetch')).toBe(
      [
        `const response = await fetch('https://api.example.com/items?q=1');`,
        ``,
        `console.log(response.status);`,
        `console.log(await response.text());`,
      ].join('\n'),
    );
  });

  it('writes Axios', () => {
    expect(generate(post, 'axios')).toBe(
      [
        `import axios from 'axios';`,
        ``,
        `const response = await axios({`,
        `  method: 'post',`,
        `  url: 'https://api.example.com/items',`,
        `  headers: {`,
        `    'Content-Type': 'application/json',`,
        `    'X-Note': 'it\\'s',`,
        `  },`,
        `  data: '{"name":"café"}',`,
        `});`,
        ``,
        `console.log(response.status);`,
        `console.log(response.data);`,
      ].join('\n'),
    );
  });

  it('writes HTTPie, with the body sent as is', () => {
    expect(generate(post, 'httpie')).toBe(
      [
        `http --raw '{"name":"café"}' \\`,
        `  POST 'https://api.example.com/items' \\`,
        `  'Content-Type:application/json' \\`,
        `  'X-Note:it'\\''s'`,
      ].join('\n'),
    );
  });

  it('writes Python requests, sending a non-ASCII body as UTF-8 bytes', () => {
    expect(generate(post, 'python')).toBe(
      [
        `import requests`,
        ``,
        `url = 'https://api.example.com/items'`,
        `headers = {`,
        `    'Content-Type': 'application/json',`,
        `    'X-Note': 'it\\'s',`,
        `}`,
        `data = '{"name":"café"}'.encode('utf-8')`,
        ``,
        `response = requests.request('POST', url, headers=headers, data=data)`,
        `print(response.status_code)`,
        `print(response.text)`,
      ].join('\n'),
    );
  });

  it('writes Go', () => {
    expect(generate(post, 'go')).toBe(
      [
        `package main`,
        ``,
        `import (`,
        `\t"fmt"`,
        `\t"io"`,
        `\t"net/http"`,
        `\t"strings"`,
        `)`,
        ``,
        `func main() {`,
        `\tbody := strings.NewReader("{\\"name\\":\\"café\\"}")`,
        `\treq, err := http.NewRequest("POST", "https://api.example.com/items", body)`,
        `\tif err != nil {`,
        `\t\tpanic(err)`,
        `\t}`,
        `\treq.Header.Add("Content-Type", "application/json")`,
        `\treq.Header.Add("X-Note", "it's")`,
        ``,
        `\tresp, err := http.DefaultClient.Do(req)`,
        `\tif err != nil {`,
        `\t\tpanic(err)`,
        `\t}`,
        `\tdefer resp.Body.Close()`,
        ``,
        `\trespBody, err := io.ReadAll(resp.Body)`,
        `\tif err != nil {`,
        `\t\tpanic(err)`,
        `\t}`,
        `\tfmt.Println(resp.Status)`,
        `\tfmt.Println(string(respBody))`,
        `}`,
      ].join('\n'),
    );
  });

  it('writes PHP with the curl extension', () => {
    expect(generate(post, 'php')).toBe(
      [
        `<?php`,
        `$ch = curl_init();`,
        `curl_setopt($ch, CURLOPT_URL, 'https://api.example.com/items');`,
        `curl_setopt($ch, CURLOPT_CUSTOMREQUEST, 'POST');`,
        `curl_setopt($ch, CURLOPT_HTTPHEADER, [`,
        `    'Content-Type: application/json',`,
        `    'X-Note: it\\'s',`,
        `]);`,
        `curl_setopt($ch, CURLOPT_POSTFIELDS, '{"name":"café"}');`,
        `curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);`,
        ``,
        `$response = curl_exec($ch);`,
        `if ($response === false) {`,
        `    echo 'Request failed: ' . curl_error($ch);`,
        `} else {`,
        `    echo $response;`,
        `}`,
        `curl_close($ch);`,
      ].join('\n'),
    );
  });

  it('uses each target’s own way of saying Basic credentials', () => {
    const r: RequestModel = { ...get, auth: { user: 'alice', password: 'pa:ss' } };
    expect(generate(r, 'curl')).toContain(`-u 'alice:pa:ss'`);
    expect(generate(r, 'fetch')).toContain(`'Authorization': 'Basic YWxpY2U6cGE6c3M='`);
    expect(generate(r, 'axios')).toContain(`auth: { username: 'alice', password: 'pa:ss' },`);
    expect(generate(r, 'httpie')).toContain(`-a 'alice:pa:ss'`);
    expect(generate(r, 'python')).toContain(`auth=('alice', 'pa:ss')`);
    expect(generate(r, 'go')).toContain(`req.SetBasicAuth("alice", "pa:ss")`);
    expect(generate(r, 'php')).toContain(`curl_setopt($ch, CURLOPT_USERPWD, 'alice:pa:ss');`);
  });

  it('sends HEAD without a body in PHP', () => {
    expect(generate({ ...get, method: 'HEAD' }, 'php')).toContain('CURLOPT_NOBODY, true');
  });

  it('round-trips: the cURL it writes parses back to the same request', () => {
    const r: RequestModel = { ...post, auth: { user: 'u', password: "p'w" } };
    expect(parseCurl(generate(r, 'curl')).request).toEqual(r);
    const del: RequestModel = { ...get, method: 'DELETE', headers: [{ name: 'Empty', value: '' }] };
    expect(parseCurl(generate(del, 'curl')).request).toEqual(del);
  });
});
