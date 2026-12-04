import { describe, it, expect } from 'vitest';
import { buildSrcdoc, SANDBOX_CSP, BRIDGE_SOURCE, SANDBOX_FLAGS } from './srcdoc';

const formatter = new Function(`${BRIDGE_SOURCE}; return __ykFormat;`)() as (v: unknown) => string;

describe('the sandbox policy', () => {
  it('blocks every network request and allows only inline code and local images', () => {
    expect(SANDBOX_CSP).toBe(
      "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src data: blob:; form-action 'none'",
    );
  });
  it('runs scripts in an opaque origin: no allow-same-origin, ever', () => {
    expect(SANDBOX_FLAGS.playground).toBe('allow-scripts');
    expect(SANDBOX_FLAGS.print).toBe('allow-scripts allow-modals');
    for (const f of Object.values(SANDBOX_FLAGS)) expect(f).not.toContain('allow-same-origin');
  });
});

describe('buildSrcdoc', () => {
  const doc = buildSrcdoc({ html: '<p>Hi</p>', css: 'p{color:red}', js: 'console.log(1)', token: 'T1' });

  it('puts the policy before anything the visitor wrote', () => {
    const csp = doc.html.indexOf('Content-Security-Policy');
    expect(csp).toBeGreaterThan(-1);
    expect(csp).toBeLessThan(doc.html.indexOf('<p>Hi</p>'));
    expect(csp).toBeLessThan(doc.html.indexOf('p{color:red}'));
    expect(doc.html).toContain(`content="${SANDBOX_CSP}"`);
  });

  it('sends links to a new window, which the sandbox then refuses to open', () => {
    expect(doc.html).toContain('<base target="_blank">');
  });

  it('installs the console bridge with this run’s token, before the visitor’s script', () => {
    expect(doc.html).toContain('__ykInstall("T1"');
    expect(doc.html.indexOf('__ykInstall')).toBeLessThan(doc.html.indexOf('console.log(1)'));
  });

  it('knows which line the visitor’s script starts on, to report errors against their own lines', () => {
    const lines = doc.html.split('\n');
    expect(lines[doc.jsLine - 1]).toBe('console.log(1)');
  });

  it('cannot be closed early by a </script> inside the visitor’s code', () => {
    const d = buildSrcdoc({ html: '', css: '', js: 'const s = "</script><b>x</b>"', token: 't' });
    expect(d.html).toContain('const s = "<\\/script><b>x</b>"');
    expect(d.html.match(/<\/script>/g)).toHaveLength(2);
  });

  it('tells the page when the document is being left, so a navigation away can be caught', () => {
    expect(BRIDGE_SOURCE).toMatch(/addEventListener\('pagehide'[^]*send\('left'/);
  });

  it('runs the script as a module when asked, for top-level await', () => {
    expect(buildSrcdoc({ html: '', css: '', js: 'await 1', token: 't', module: true }).html).toContain('<script type="module">');
  });

  it('adds the print listener and page setup only for printing', () => {
    expect(doc.html).not.toContain('yk-print');
    const p = buildSrcdoc({ html: '<p>x</p>', css: '', js: '', token: 't', print: { page: '@page { size: A4; margin: 15mm; }' } });
    expect(p.html).toContain('yk-print');
    expect(p.html).toContain('@page { size: A4; margin: 15mm; }');
  });
});

describe('the console formatter', () => {
  it('prints values the way a console does', () => {
    expect(formatter('plain')).toBe('plain');
    expect(formatter(42)).toBe('42');
    expect(formatter(undefined)).toBe('undefined');
    expect(formatter(null)).toBe('null');
    expect(formatter(10n)).toBe('10n');
    expect(formatter(Symbol('s'))).toBe('Symbol(s)');
    expect(formatter([1, 'a', { b: [true] }])).toBe("[1, 'a', {b: [true]}]");
    expect(formatter({ 'a b': 1 })).toBe("{'a b': 1}");
    expect(formatter(function named() {})).toBe('ƒ named()');
    expect(formatter(new Map([[1, 'x']]))).toBe("Map(1) {1 => 'x'}");
    expect(formatter(new Set([1]))).toBe('Set(1) {1}');
    expect(formatter(new Error('bad'))).toMatch(/^Error: bad/);
    expect(formatter(new Date(0))).toBe('1970-01-01T00:00:00.000Z');
  });

  it('survives cycles and deep nesting', () => {
    const a: Record<string, unknown> = { x: 1 };
    a.self = a;
    expect(formatter(a)).toBe('{x: 1, self: [Circular]}');
    expect(formatter({ a: { b: { c: { d: { e: 1 } } } } })).toBe('{a: {b: {c: {d: [Object]}}}}');
  });

  it('shortens very long arrays', () => {
    expect(formatter(Array.from({ length: 120 }, (_, i) => i))).toMatch(/, 99, … 20 more\]$/);
  });
});
