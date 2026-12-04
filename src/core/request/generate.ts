/**
 * Writing a RequestModel out as code.
 *
 * Every target sends the body exactly as given, as a string, rather than
 * re-serialising it: a JSON body that was reformatted is a different body, and
 * that matters the moment the request is signed or hashed.
 */
import { basicAuthValue, hasHeader, usableHeaders, type Header, type RequestModel } from './model';

export type Target = 'curl' | 'fetch' | 'axios' | 'httpie' | 'python' | 'go' | 'php';

export const TARGETS: readonly { id: Target; label: string; file: string }[] = [
  { id: 'curl', label: 'cURL', file: 'request.sh' },
  { id: 'fetch', label: 'fetch', file: 'request.js' },
  { id: 'axios', label: 'Axios', file: 'request.js' },
  { id: 'httpie', label: 'HTTPie', file: 'request.sh' },
  { id: 'python', label: 'Python', file: 'request.py' },
  { id: 'go', label: 'Go', file: 'main.go' },
  { id: 'php', label: 'PHP', file: 'request.php' },
];

export function shellQuote(s: string): string {
  return `'${s.replace(/'/g, `'\\''`)}'`;
}

const control = (c: string) => `\\x${c.charCodeAt(0).toString(16).padStart(2, '0')}`;

export function jsString(s: string): string {
  const body = s.replace(/[\\'\n\r\t\u2028\u2029\x00-\x1f\x7f]/g, (c) => {
    switch (c) {
      case '\\': return '\\\\';
      case "'": return "\\'";
      case '\n': return '\\n';
      case '\r': return '\\r';
      case '\t': return '\\t';
      case '\u2028': return '\\u2028';
      case '\u2029': return '\\u2029';
      default: return control(c);
    }
  });
  return `'${body}'`;
}

export function pyString(s: string): string {
  const body = s.replace(/[\\'\n\r\t\x00-\x1f\x7f]/g, (c) => {
    switch (c) {
      case '\\': return '\\\\';
      case "'": return "\\'";
      case '\n': return '\\n';
      case '\r': return '\\r';
      case '\t': return '\\t';
      default: return control(c);
    }
  });
  return `'${body}'`;
}

export function goString(s: string): string {
  const body = s.replace(/[\\"\n\r\t\x00-\x1f\x7f]/g, (c) => {
    switch (c) {
      case '\\': return '\\\\';
      case '"': return '\\"';
      case '\n': return '\\n';
      case '\r': return '\\r';
      case '\t': return '\\t';
      default: return control(c);
    }
  });
  return `"${body}"`;
}

/** PHP single quotes take everything literally except \\ and \', so line breaks stay as they are. */
export function phpString(s: string): string {
  return `'${s.replace(/[\\']/g, (c) => `\\${c}`)}'`;
}

/** Headers to write, with Basic credentials as a header for targets that have no option of their own. */
function headersWithAuth(r: RequestModel): Header[] {
  const headers = usableHeaders(r.headers);
  if (r.auth && !hasHeader(headers, 'Authorization')) {
    headers.push({ name: 'Authorization', value: basicAuthValue(r.auth) });
  }
  return headers;
}

function curl(r: RequestModel): string {
  const m = r.method.toUpperCase();
  let first = 'curl';
  if (m === 'HEAD') first += ' --head';
  else if (!((m === 'GET' && !r.body) || (m === 'POST' && r.body))) first += ` -X ${m}`;
  const parts = [`${first} ${shellQuote(r.url)}`];
  // An empty value is written "Name;": "Name:" would tell curl to remove the header.
  for (const h of usableHeaders(r.headers)) parts.push(`-H ${shellQuote(h.value === '' ? `${h.name};` : `${h.name}: ${h.value}`)}`);
  if (r.auth) parts.push(`-u ${shellQuote(`${r.auth.user}:${r.auth.password}`)}`);
  if (r.body) parts.push(`--data-raw ${shellQuote(r.body)}`);
  return parts.join(' \\\n  ');
}

function fetchCode(r: RequestModel): string {
  const m = r.method.toUpperCase();
  const headers = headersWithAuth(r);
  const noBody = m === 'GET' || m === 'HEAD';
  const opts: string[] = [];
  if (m !== 'GET') opts.push(`  method: ${jsString(m)},`);
  if (headers.length) {
    opts.push('  headers: {');
    for (const h of headers) opts.push(`    ${jsString(h.name)}: ${jsString(h.value)},`);
    opts.push('  },');
  }
  if (r.body && noBody) opts.push(`  // fetch() refuses a body on ${m}, so the body was left out.`);
  else if (r.body) opts.push(`  body: ${jsString(r.body)},`);
  const call = opts.length
    ? [`const response = await fetch(${jsString(r.url)}, {`, ...opts, '});']
    : [`const response = await fetch(${jsString(r.url)});`];
  return [...call, '', 'console.log(response.status);', 'console.log(await response.text());'].join('\n');
}

function axios(r: RequestModel): string {
  const headers = usableHeaders(r.headers);
  const lines = [`import axios from 'axios';`, '', 'const response = await axios({'];
  lines.push(`  method: ${jsString(r.method.toLowerCase())},`, `  url: ${jsString(r.url)},`);
  if (headers.length) {
    lines.push('  headers: {');
    for (const h of headers) lines.push(`    ${jsString(h.name)}: ${jsString(h.value)},`);
    lines.push('  },');
  }
  if (r.auth) lines.push(`  auth: { username: ${jsString(r.auth.user)}, password: ${jsString(r.auth.password)} },`);
  if (r.body) lines.push(`  data: ${jsString(r.body)},`);
  lines.push('});', '', 'console.log(response.status);', 'console.log(response.data);');
  return lines.join('\n');
}

function httpie(r: RequestModel): string {
  const opts: string[] = [];
  if (r.body) opts.push(`--raw ${shellQuote(r.body)}`);
  if (r.auth) opts.push(`-a ${shellQuote(`${r.auth.user}:${r.auth.password}`)}`);
  const request = `${r.method.toUpperCase()} ${shellQuote(r.url)}`;
  const parts = opts.length ? [`http ${opts.join(' ')}`, request] : [`http ${request}`];
  // HTTPie writes an empty header as "Name;"; "Name:" would remove it.
  for (const h of usableHeaders(r.headers)) parts.push(shellQuote(h.value === '' ? `${h.name};` : `${h.name}:${h.value}`));
  return parts.join(' \\\n  ');
}

function python(r: RequestModel): string {
  const headers = usableHeaders(r.headers);
  const lines = ['import requests', '', `url = ${pyString(r.url)}`];
  const args = ['url'];
  if (headers.length) {
    lines.push('headers = {');
    for (const h of headers) lines.push(`    ${pyString(h.name)}: ${pyString(h.value)},`);
    lines.push('}');
    args.push('headers=headers');
  }
  if (r.body) {
    // How a str body is encoded has varied across requests and urllib3 versions (older stacks used
    // Latin-1); explicit UTF-8 bytes send the same bytes everywhere.
    lines.push(`data = ${pyString(r.body)}${/[^\x00-\x7f]/.test(r.body) ? ".encode('utf-8')" : ''}`);
    args.push('data=data');
  }
  if (r.auth) args.push(`auth=(${pyString(r.auth.user)}, ${pyString(r.auth.password)})`);
  lines.push(
    '',
    `response = requests.request(${pyString(r.method.toUpperCase())}, ${args.join(', ')})`,
    'print(response.status_code)',
    'print(response.text)',
  );
  return lines.join('\n');
}

function go(r: RequestModel): string {
  const imports = ['"fmt"', '"io"', '"net/http"'];
  if (r.body) imports.push('"strings"');
  const lines = ['package main', '', 'import (', ...imports.map((i) => `\t${i}`), ')', '', 'func main() {'];
  if (r.body) lines.push(`\tbody := strings.NewReader(${goString(r.body)})`);
  lines.push(
    `\treq, err := http.NewRequest(${goString(r.method.toUpperCase())}, ${goString(r.url)}, ${r.body ? 'body' : 'nil'})`,
    '\tif err != nil {',
    '\t\tpanic(err)',
    '\t}',
  );
  for (const h of usableHeaders(r.headers)) lines.push(`\treq.Header.Add(${goString(h.name)}, ${goString(h.value)})`);
  if (r.auth) lines.push(`\treq.SetBasicAuth(${goString(r.auth.user)}, ${goString(r.auth.password)})`);
  lines.push(
    '',
    '\tresp, err := http.DefaultClient.Do(req)',
    '\tif err != nil {',
    '\t\tpanic(err)',
    '\t}',
    '\tdefer resp.Body.Close()',
    '',
    '\trespBody, err := io.ReadAll(resp.Body)',
    '\tif err != nil {',
    '\t\tpanic(err)',
    '\t}',
    '\tfmt.Println(resp.Status)',
    '\tfmt.Println(string(respBody))',
    '}',
  );
  return lines.join('\n');
}

function php(r: RequestModel): string {
  const m = r.method.toUpperCase();
  const headers = usableHeaders(r.headers);
  const lines = ['<?php', '$ch = curl_init();', `curl_setopt($ch, CURLOPT_URL, ${phpString(r.url)});`];
  if (m === 'HEAD') lines.push('curl_setopt($ch, CURLOPT_NOBODY, true);');
  else if (m !== 'GET') lines.push(`curl_setopt($ch, CURLOPT_CUSTOMREQUEST, ${phpString(m)});`);
  if (headers.length) {
    lines.push('curl_setopt($ch, CURLOPT_HTTPHEADER, [');
    for (const h of headers) lines.push(`    ${phpString(h.value === '' ? `${h.name};` : `${h.name}: ${h.value}`)},`);
    lines.push(']);');
  }
  if (r.auth) lines.push(`curl_setopt($ch, CURLOPT_USERPWD, ${phpString(`${r.auth.user}:${r.auth.password}`)});`);
  if (r.body) lines.push(`curl_setopt($ch, CURLOPT_POSTFIELDS, ${phpString(r.body)});`);
  lines.push(
    'curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);',
    '',
    '$response = curl_exec($ch);',
    'if ($response === false) {',
    "    echo 'Request failed: ' . curl_error($ch);",
    '} else {',
    '    echo $response;',
    '}',
    'curl_close($ch);',
  );
  return lines.join('\n');
}

const WRITERS: Record<Target, (r: RequestModel) => string> = { curl, fetch: fetchCode, axios, httpie, python, go, php };

export function generate(request: RequestModel, target: Target): string {
  return WRITERS[target](request);
}
