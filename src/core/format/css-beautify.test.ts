import { describe, expect, it } from 'vitest';
import { MAX_CSS_CHARS, formatCss } from './css-beautify';
import { minifyCss } from './css';

describe('formatCss', () => {
  it('puts one declaration on a line, indented, with a space after the colon', () => {
    expect(formatCss('.a{color:red;margin:0 auto}')).toBe('.a {\n  color: red;\n  margin: 0 auto;\n}\n');
  });

  it('leaves a blank line between rules and splits selector lists', () => {
    expect(formatCss('h1,h2{margin:0}p{color:blue}')).toBe('h1,\nh2 {\n  margin: 0;\n}\n\np {\n  color: blue;\n}\n');
  });

  it('indents rules inside @media and nested rules', () => {
    expect(formatCss('@media (min-width:600px){.a{color:red}.b{color:blue}}')).toBe(
      '@media (min-width:600px) {\n  .a {\n    color: red;\n  }\n\n  .b {\n    color: blue;\n  }\n}\n',
    );
    expect(formatCss('.card{padding:1rem;&:hover{color:red}}')).toBe(
      '.card {\n  padding: 1rem;\n\n  &:hover {\n    color: red;\n  }\n}\n',
    );
  });

  it('does not touch a selector colon, a string or a url', () => {
    expect(formatCss('a:hover{content:"a;{b}";background:url(data:image/png;base64,AA==)}')).toBe(
      'a:hover {\n  content: "a;{b}";\n  background: url(data:image/png;base64,AA==);\n}\n',
    );
  });

  it('keeps comments on their own line', () => {
    expect(formatCss('/* top */.a{/* why */color:red}')).toBe('/* top */\n.a {\n  /* why */\n  color: red;\n}\n');
  });

  it('keeps statement at-rules whole', () => {
    expect(formatCss('@import url("a.css");@charset "utf-8";.a{color:red}')).toBe(
      '@import url("a.css");\n@charset "utf-8";\n\n.a {\n  color: red;\n}\n',
    );
  });

  it('collapses runs of whitespace in values but keeps !important attached', () => {
    expect(formatCss('.a  {\n\n  color :   red   !important ;  }')).toBe('.a {\n  color: red !important;\n}\n');
  });

  it('indents with tabs or four spaces when asked', () => {
    expect(formatCss('.a{color:red}', { indent: '\t' })).toBe('.a {\n\tcolor: red;\n}\n');
  });

  it('round-trips: minifying the formatted CSS gives the minified original', () => {
    const src = '@media screen and (max-width:40em){.nav>li+li{margin:0 0 0 1em;color:rgb(0 0 0 / 50%)}}a:not(.b):hover{x:y}';
    expect(minifyCss(formatCss(src))).toBe(minifyCss(src));
  });

  it('names the line of a brace that never closes', () => {
    expect(() => formatCss('.a {\n  color: red;\n.b { color: blue; }')).toThrow(/line 1/);
  });

  it('names the line of a stray closing brace', () => {
    expect(() => formatCss('.a { color: red; }\n}')).toThrow(/line 2/);
  });

  it('refuses input past the cap with a plain message', () => {
    expect(() => formatCss('a'.repeat(MAX_CSS_CHARS + 1))).toThrow(/up to 2 MB/);
  });
});
