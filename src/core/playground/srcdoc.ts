/**
 * The document the code playgrounds (and HTML to PDF) run the visitor's code in.
 *
 * Two locks, both needed:
 *
 *   - The iframe is sandboxed WITHOUT allow-same-origin, so the code runs in an
 *     opaque origin: it cannot read this site's storage, cookies or DOM, and it
 *     cannot open windows or navigate the page around it.
 *   - The document's own Content-Security-Policy blocks every network request
 *     (fetch, images, scripts, styles, fonts, forms). Only inline code and
 *     data:/blob: images run.
 *
 * A third lock lives in the HOSTING page's headers: SANDBOX_PAGE_CSP below,
 * served on SANDBOX_ROUTES (prerender/render.ts writes it into _headers). The
 * frame's own CSP cannot stop the frame navigating itself (setting location,
 * a meta refresh), but the parent page's frame-src governs every navigation of
 * a frame it embeds, so the request is refused before it leaves. index.tsx
 * forces a full page load into and out of these routes, because a client-side
 * navigation would keep the previous document's headers.
 *
 * One route stays open, and the copy must not claim otherwise: WebRTC
 * connections are outside CSP's reach. The code can only ever send what the
 * visitor typed into it.
 *
 * Console output and errors come back to the page by postMessage, tagged with
 * a per-run token so a message from an older run is never shown as current.
 */

export const SANDBOX_CSP =
  "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src data: blob:; form-action 'none'";

/** iframe sandbox values. print adds allow-modals, which window.print() needs inside a sandbox. */
export const SANDBOX_FLAGS = {
  playground: 'allow-scripts',
  print: 'allow-scripts allow-modals',
} as const;

/**
 * Runs inside the sandbox, so it is plain ES5-ish source in a string: it must
 * survive the bundler untouched, and it is tested by evaluating this same text.
 */
export const BRIDGE_SOURCE = String.raw`
function __ykFormat(v, depth, seen) {
  depth = depth || 0;
  seen = seen || [];
  var t = typeof v;
  if (t === 'string') {
    return depth === 0 ? v : "'" + v.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n') + "'";
  }
  if (v === null || v === undefined || t === 'number' || t === 'boolean') return String(v);
  if (t === 'bigint') return String(v) + 'n';
  if (t === 'symbol') return v.toString();
  if (t === 'function') return 'ƒ ' + (v.name || 'anonymous') + '()';
  if (v instanceof Error) return String(v);
  if (v instanceof Date) return isNaN(v.getTime()) ? 'Invalid Date' : v.toISOString();
  if (v instanceof RegExp) return String(v);
  if (seen.indexOf(v) >= 0) return '[Circular]';
  if (depth >= 4) return Array.isArray(v) ? '[Array]' : '[Object]';
  seen = seen.concat([v]);
  var inner = function (x) { return __ykFormat(x, depth + 1, seen); };
  if (Array.isArray(v)) {
    var items = v.slice(0, 100).map(inner);
    if (v.length > 100) items.push('… ' + (v.length - 100) + ' more');
    return '[' + items.join(', ') + ']';
  }
  if (v instanceof Map) {
    var me = [];
    v.forEach(function (val, key) { if (me.length < 100) me.push(inner(key) + ' => ' + inner(val)); });
    return 'Map(' + v.size + ') {' + me.join(', ') + '}';
  }
  if (v instanceof Set) {
    var se = [];
    v.forEach(function (val) { if (se.length < 100) se.push(inner(val)); });
    return 'Set(' + v.size + ') {' + se.join(', ') + '}';
  }
  if (typeof Node !== 'undefined' && v instanceof Node) {
    return v.nodeType === 1 ? '<' + v.tagName.toLowerCase() + (v.id ? ' id="' + v.id + '"' : '') + '>' : v.nodeName;
  }
  var keys = Object.keys(v);
  var props = keys.slice(0, 100).map(function (k) {
    var val;
    try { val = inner(v[k]); } catch (e) { val = '[Error]'; }
    return (/^[A-Za-z_$][\w$]*$/.test(k) ? k : __ykFormat(k, 1, [])) + ': ' + val;
  });
  if (keys.length > 100) props.push('… ' + (keys.length - 100) + ' more');
  var ctor = v.constructor && v.constructor.name;
  return (ctor && ctor !== 'Object' ? ctor + ' ' : '') + '{' + props.join(', ') + '}';
}
function __ykInstall(token, offset) {
  var send = function (level, text) {
    try { parent.postMessage({ source: 'yk-playground', token: token, level: level, text: text }, '*'); } catch (e) {}
  };
  ['log', 'info', 'warn', 'error', 'debug', 'table'].forEach(function (level) {
    var orig = console[level];
    console[level] = function () {
      var args = Array.prototype.slice.call(arguments);
      send(level === 'table' ? 'log' : level, args.map(function (a) { return __ykFormat(a); }).join(' '));
      try { orig.apply(console, args); } catch (e) {}
    };
  });
  console.clear = function () { send('clear', ''); };
  window.addEventListener('error', function (e) {
    var line = e.lineno && offset ? e.lineno - offset + 1 : 0;
    send('error', 'Uncaught ' + (e.error ? __ykFormat(e.error, 1) : e.message) + (line > 0 ? ' (line ' + line + ')' : ''));
  });
  window.addEventListener('unhandledrejection', function (e) {
    send('error', 'Uncaught (in promise) ' + __ykFormat(e.reason, 1));
  });
  window.addEventListener('pagehide', function () { send('left', ''); });
  window.addEventListener('securitypolicyviolation', function (e) {
    var what = e.blockedURI && e.blockedURI !== 'inline' && e.blockedURI !== 'eval' ? e.blockedURI : e.effectiveDirective;
    send('warn', 'Blocked by the sandbox: ' + what + ' (' + e.effectiveDirective + '). Network access is off here.');
  });
}
`;

const PRINT_SOURCE = String.raw`
window.addEventListener('message', function (e) {
  if (e.source === parent && e.data && e.data.source === 'yk-print' && e.data.token === __ykToken) window.print();
});
`;

export interface SrcdocInput {
  html: string;
  css: string;
  js: string;
  token: string;
  /** Run the script as an ES module (top-level await, strict mode). */
  module?: boolean;
  /** Build for printing: adds the print listener and the @page rules. */
  print?: { page: string };
}

export interface Srcdoc {
  html: string;
  /** The line of the document the visitor's script starts on, so errors can name their line. */
  jsLine: number;
}

const OFFSET = '__YK_OFFSET__';

export function buildSrcdoc(input: SrcdocInput): Srcdoc {
  const token = JSON.stringify(input.token);
  const js = input.js.replace(/<\/script/gi, '<\\/script');
  const css = input.css.replace(/<\/style/gi, '<\\/style');
  const head = [
    '<!DOCTYPE html>',
    '<html><head>',
    '<meta charset="utf-8">',
    `<meta http-equiv="Content-Security-Policy" content="${SANDBOX_CSP}">`,
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<base target="_blank">',
    `<script>(function () {${BRIDGE_SOURCE}__ykInstall(${token}, ${OFFSET});${
      input.print ? `var __ykToken = ${token};${PRINT_SOURCE}` : ''
    }})();</script>`,
    `<style>${input.print ? `${input.print.page}\n` : ''}${css}</style>`,
    '</head><body>',
    input.html,
  ].join('\n');
  const jsLine = head.split('\n').length + 2;
  const tail = js.trim() ? `\n<script${input.module ? ' type="module"' : ''}>\n${js}\n</script>` : '';
  const html = `${head}${tail}\n</body></html>`.replace(OFFSET, String(jsLine));
  return { html, jsLine };
}

/** The pages that host user code in a sandboxed frame. */
export const SANDBOX_ROUTES = ['html-playground', 'javascript-playground', 'html-to-pdf'] as const;

/**
 * The hosting page's policy: frames may only be our own srcdoc documents (and
 * blob:/data: ones), so sandboxed code cannot navigate its frame to another
 * site and carry data out in the URL. Scoped to SANDBOX_ROUTES so it can never
 * block an ad frame on any other page.
 */
export const SANDBOX_PAGE_CSP = "frame-src 'self' blob: data:";

export const isSandboxRoute = (key: string | undefined): boolean =>
  key !== undefined && (SANDBOX_ROUTES as readonly string[]).includes(key);
