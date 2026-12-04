import { describe, it, expect } from 'vitest';
import { cssRule } from './rule';

describe('cssRule', () => {
  it('wraps declarations in a rule, one per line, indented', () => {
    expect(cssRule('.box', 'color: red;\nbackground: blue;')).toBe('.box {\n  color: red;\n  background: blue;\n}');
  });

  it('accepts a list and adds missing semicolons', () => {
    expect(cssRule('.box', ['color: red', 'padding: 0;'])).toBe('.box {\n  color: red;\n  padding: 0;\n}');
  });

  it('drops empty declarations', () => {
    expect(cssRule('a', ['', 'color: red'])).toBe('a {\n  color: red;\n}');
  });
});
