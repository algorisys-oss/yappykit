import { describe, expect, it } from 'vitest';
import { minifyJs } from './minify';
import { formatJs } from './format';

describe('minifyJs', () => {
  it('shrinks code and keeps its behaviour', async () => {
    const src = 'function add(first, second) {\n  // sum\n  return first + second;\n}\nconsole.log(add(1, 2));\n';
    const out = await minifyJs(src, { mangle: true, keepLicense: true });
    expect(out.code.length).toBeLessThan(src.length);
    expect(out.code).not.toContain('// sum');
    const logs: unknown[] = [];
    new Function('console', out.code)({ log: (v: unknown) => logs.push(v) });
    expect(logs).toEqual([3]);
  });

  it('keeps /*! licence */ comments when asked', async () => {
    const out = await minifyJs('/*! MIT licence */\nvar a = 1;', { mangle: true, keepLicense: true });
    expect(out.code).toContain('MIT licence');
  });

  it('reports a syntax error with its line and column', async () => {
    await expect(minifyJs('var = 1;', { mangle: true, keepLicense: true })).rejects.toThrow(/line 1, column \d+/);
  });
});

describe('formatJs', () => {
  it('indents, keeps comments and handles JSX', async () => {
    const out = await formatJs('const a={b:1,c:[1,2]};// note\nconst el=<div className="x">{a.b}</div>', { indent: 2, semi: true, singleQuote: false });
    expect(out).toContain('const a = { b: 1, c: [1, 2] };');
    expect(out).toContain('// note');
    expect(out).toContain('<div className="x">{a.b}</div>');
  });

  it('uses the chosen indent and quotes', async () => {
    const out = await formatJs('function f(){if(x){return "y"}}', { indent: 4, semi: false, singleQuote: true });
    expect(out).toBe("function f() {\n    if (x) {\n        return 'y'\n    }\n}\n");
  });

  it('reports a syntax error with its line and column', async () => {
    await expect(formatJs('let x = ;', { indent: 2, semi: true, singleQuote: false })).rejects.toThrow(/line 1, column \d+/);
  });
});
