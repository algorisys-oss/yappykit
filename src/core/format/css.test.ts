import { describe, it, expect } from 'vitest';
import { minifyCss } from './css';

describe('minifyCss', () => {
  it('drops comments and the whitespace around punctuation', () => {
    const css = '/* theme */\nbody {\n  color : red ;\n  margin: 0 auto;\n}\n\na > b , c ~ d + e { padding: 1px }\n';
    expect(minifyCss(css)).toBe('body{color:red;margin:0 auto}a>b,c~d+e{padding:1px}');
  });

  it('never touches strings, url() or the spaces calc() needs', () => {
    const css = '.x { width: calc( 100% - 2 * 10px ); content: "a  ;  b /* no */"; background: url(data:image/png;base64,AB==) }';
    expect(minifyCss(css)).toBe('.x{width:calc(100% - 2 * 10px);content:"a  ;  b /* no */";background:url(data:image/png;base64,AB==)}');
  });

  it('keeps /*! licence comments */', () => {
    expect(minifyCss('/*! MIT */\na { b: c }')).toBe('/*! MIT */a{b:c}');
  });

  it('keeps the space before a pseudo-class, where it changes the selector', () => {
    expect(minifyCss('a :hover { x: y }')).toBe('a :hover{x:y}');
    expect(minifyCss('.a { color: red; & :hover { color: blue } }')).toBe('.a{color:red;& :hover{color:blue}}');
  });

  it('keeps the space between "and" and "(" in a media query, which it needs', () => {
    expect(minifyCss('@media screen and (max-width: 600px) {\n  a { b: c; }\n}')).toBe(
      '@media screen and (max-width: 600px){a{b:c}}',
    );
  });

  it('tightens !important and drops the last semicolon in a block', () => {
    expect(minifyCss('a { color: red !important; }')).toBe('a{color:red!important}');
    // A file that may be joined to another keeps its last semicolon.
    expect(minifyCss('@import "a.css";\n')).toBe('@import "a.css";');
  });

  it('keeps an escaped character in a selector', () => {
    expect(minifyCss('.md\\:flex { display: flex }')).toBe('.md\\:flex{display:flex}');
  });

  it('returns nothing for nothing', () => {
    expect(minifyCss('  /* only a comment */ ')).toBe('');
  });
});
