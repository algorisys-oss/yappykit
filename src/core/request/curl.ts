/**
 * Reading a cURL command into a RequestModel.
 *
 * Covers the options people actually paste: the ones browsers write in "Copy
 * as cURL", and the ones API docs use. Anything that changes the request but
 * cannot be carried over (a file to upload, a multipart form) is reported as a
 * warning rather than silently dropped; flags that only change how curl itself
 * behaves (-s, -L, -k, --compressed) are ignored, because they do not change
 * the request.
 */
import { hasHeader, type Header, type RequestModel } from './model';
import { splitShellWords, ShellParseError } from './shell';

export class CurlParseError extends Error {}

export interface ParsedCurl {
  request: RequestModel;
  warnings: string[];
}

/** Options whose value we read. Long names map to the short form they share a meaning with. */
const VALUE_OPTIONS: Record<string, string> = {
  '-X': '-X',
  '--request': '-X',
  '-H': '-H',
  '--header': '-H',
  '-d': '-d',
  '--data': '-d',
  '--data-ascii': '-d',
  '--data-binary': '--data-binary',
  '--data-raw': '--data-raw',
  '--data-urlencode': '--data-urlencode',
  '--json': '--json',
  '-u': '-u',
  '--user': '-u',
  '-A': '-A',
  '--user-agent': '-A',
  '-e': '-e',
  '--referer': '-e',
  '-b': '-b',
  '--cookie': '-b',
  '--url': '--url',
  '-F': '-F',
  '--form': '-F',
  '--form-string': '-F',
};

/** Options that take a value and do not change the request, or change it in a way we cannot reproduce. */
const IGNORED_WITH_VALUE: Record<string, string> = {
  '-o': 'writes the response to a file',
  '--output': 'writes the response to a file',
  '-m': 'sets a time limit',
  '--max-time': 'sets a time limit',
  '--connect-timeout': 'sets a time limit',
  '-x': 'sends the request through a proxy',
  '--proxy': 'sends the request through a proxy',
  '--retry': 'retries failed requests',
  '-w': 'prints extra details after the response',
  '--write-out': 'prints extra details after the response',
  '--cacert': 'uses a certificate file',
  '--cert': 'uses a client certificate',
  '-E': 'uses a client certificate',
  '--key': 'uses a client key file',
  '-T': 'uploads a file',
  '--upload-file': 'uploads a file',
  '-c': 'saves cookies to a file',
  '--cookie-jar': 'saves cookies to a file',
  '--resolve': 'overrides DNS',
  '--limit-rate': 'limits the speed',
  '--max-redirs': 'limits redirects',
  '-r': 'asks for part of the response',
  '--range': 'asks for part of the response',
};

/** Flags with no value that leave the request itself unchanged. */
const HARMLESS_FLAGS = new Set([
  '-s', '--silent', '-S', '--show-error', '-L', '--location', '-k', '--insecure', '-v', '--verbose',
  '-i', '--include', '--compressed', '-f', '--fail', '-g', '--globoff', '--http1.0', '--http1.1', '--http2',
  '--http2-prior-knowledge', '--http3', '-N', '--no-buffer', '-#', '--progress-bar', '-q', '--disable',
  '--location-trusted', '--fail-with-body', '--no-progress-meter', '-0', '-1', '-2', '-3', '-4', '-6',
  '--tlsv1.2', '--tlsv1.3', '--ssl-reqd', '--path-as-is', '-j', '--junk-session-cookies', '-n', '--netrc',
]);

const SHORT_FLAGS_NO_VALUE = new Set(['s', 'S', 'L', 'k', 'v', 'i', 'f', 'g', 'N', 'q', 'j', 'n', 'I', 'G', '#', '0', '1', '2', '3', '4', '6']);

/** Turn "-sSL" into "-s -S -L" and "-XPOST" into "-X POST", the two ways curl lets short options be stuck together. */
function expandShort(words: string[]): string[] {
  const out: string[] = [];
  for (const w of words) {
    if (!/^-[A-Za-z#0-9]{2,}/.test(w) || w.startsWith('--')) {
      out.push(w);
      continue;
    }
    const letters = w.slice(1);
    let j = 0;
    while (j < letters.length) {
      const l = letters[j]!;
      if (SHORT_FLAGS_NO_VALUE.has(l)) {
        out.push(`-${l}`);
        j++;
        continue;
      }
      // A short option that takes a value: the rest of the word is the value.
      out.push(`-${l}`);
      const rest = letters.slice(j + 1);
      if (rest) out.push(rest);
      break;
    }
  }
  return out;
}

function splitHeader(raw: string): Header | null {
  const colon = raw.indexOf(':');
  if (colon === -1) {
    // curl's "Name;" sends a header with an empty value.
    const name = raw.replace(/;\s*$/, '').trim();
    return raw.trim().endsWith(';') && name ? { name, value: '' } : null;
  }
  return { name: raw.slice(0, colon).trim(), value: raw.slice(colon + 1).trim() };
}

function urlEncodeData(spec: string): string {
  const eq = spec.indexOf('=');
  if (eq === -1) return encodeURIComponent(spec);
  const name = spec.slice(0, eq);
  const value = encodeURIComponent(spec.slice(eq + 1));
  return name ? `${name}=${value}` : value;
}

export function parseCurl(input: string): ParsedCurl {
  const text = input.trim().replace(/^\$\s+/, '');
  if (/\^\r?\n|\^"/.test(text)) {
    throw new CurlParseError(
      'This looks like a command copied for Windows cmd, which escapes with ^. In the browser, choose "Copy as cURL (bash)" instead and paste that.',
    );
  }
  let words: string[];
  try {
    words = splitShellWords(text);
  } catch (err) {
    if (err instanceof ShellParseError) throw new CurlParseError(err.message);
    throw err;
  }
  if (words[0] !== 'curl' && words[0] !== 'curl.exe') {
    throw new CurlParseError('Paste a command that starts with curl.');
  }
  words = expandShort(words.slice(1));

  const warnings: string[] = [];
  const headers: Header[] = [];
  const data: string[] = [];
  let explicitMethod: string | null = null;
  let url = '';
  let auth: RequestModel['auth'] = null;
  let head = false;
  let get = false;
  let json = false;
  let form = false;
  let afterDoubleDash = false;

  for (let i = 0; i < words.length; i++) {
    const w = words[i]!;
    if (afterDoubleDash || !w.startsWith('-') || w === '-') {
      if (!url) url = w;
      else warnings.push(`Only one URL is used. "${w}" was ignored.`);
      continue;
    }
    if (w === '--') {
      afterDoubleDash = true;
      continue;
    }
    if (HARMLESS_FLAGS.has(w)) continue;
    if (w === '-I' || w === '--head') {
      head = true;
      continue;
    }
    if (w === '-G' || w === '--get') {
      get = true;
      continue;
    }
    const takeValue = (): string => {
      const v = words[i + 1];
      if (v === undefined) throw new CurlParseError(`${w} needs a value after it.`);
      i++;
      return v;
    };
    if (w in IGNORED_WITH_VALUE) {
      const v = takeValue();
      warnings.push(`${w} ${v} ${IGNORED_WITH_VALUE[w]}, which the generated code does not do.`);
      continue;
    }
    const opt = VALUE_OPTIONS[w];
    if (!opt) {
      warnings.push(`${w} is not an option this converter knows, so it was ignored.`);
      continue;
    }
    const v = takeValue();
    switch (opt) {
      case '-X':
        explicitMethod = v.toUpperCase();
        break;
      case '-H': {
        const h = splitHeader(v);
        if (h) headers.push(h);
        else warnings.push(`"${v}" is not a header (Name: value), so it was ignored.`);
        break;
      }
      case '-d':
      case '--data-binary':
        if (v.startsWith('@')) {
          warnings.push(`${w} ${v} reads the body from the file ${v.slice(1)}, which is on your computer, not here. Paste the file's contents into the body instead.`);
          break;
        }
        data.push(v);
        break;
      case '--data-raw':
        data.push(v);
        break;
      case '--data-urlencode':
        if (/^[^=]*@/.test(v) && !v.includes('=')) {
          warnings.push(`${w} ${v} reads from a file, which is not here. It was left out.`);
          break;
        }
        data.push(urlEncodeData(v));
        break;
      case '--json':
        json = true;
        data.push(v);
        break;
      case '-u': {
        const colon = v.indexOf(':');
        if (colon === -1) {
          auth = { user: v, password: '' };
          warnings.push('-u has no password, so curl asks for the password when it runs. Add it after a colon: -u user:password.');
        } else {
          auth = { user: v.slice(0, colon), password: v.slice(colon + 1) };
        }
        break;
      }
      case '-A':
        headers.push({ name: 'User-Agent', value: v });
        break;
      case '-e':
        headers.push({ name: 'Referer', value: v });
        break;
      case '-b':
        if (v.includes('=')) headers.push({ name: 'Cookie', value: v });
        else warnings.push(`-b ${v} reads cookies from a file, which is not here. It was left out.`);
        break;
      case '--url':
        if (!url) url = v;
        else warnings.push(`Only one URL is used. "${v}" was ignored.`);
        break;
      case '-F':
        form = true;
        break;
    }
  }

  if (form) {
    warnings.push('-F sends a multipart form, possibly with files. That is not converted; the request below has no form fields.');
  }
  if (!url) throw new CurlParseError('This curl command has no URL.');

  let body = '';
  if (data.length) {
    if (get) {
      url += (url.includes('?') ? '&' : '?') + data.join('&');
    } else {
      body = json ? data.join('') : data.join('&');
      if (json) {
        if (!hasHeader(headers, 'Content-Type')) headers.push({ name: 'Content-Type', value: 'application/json' });
        if (!hasHeader(headers, 'Accept')) headers.push({ name: 'Accept', value: 'application/json' });
      } else if (!hasHeader(headers, 'Content-Type')) {
        headers.push({ name: 'Content-Type', value: 'application/x-www-form-urlencoded' });
      }
    }
  }

  const method = explicitMethod ?? (head ? 'HEAD' : body ? 'POST' : 'GET');
  return { request: { method, url, headers, body, auth }, warnings };
}
