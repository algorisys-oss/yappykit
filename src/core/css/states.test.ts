import { describe, it, expect } from 'vitest';
import { previewStatesCss, statesCss } from './states';

const rules = {
  base: ['color: red', 'transition: transform 0.15s'],
  hover: ['color: blue'],
  focusVisible: ['outline: 3px solid black'],
  active: [],
};

describe('statesCss', () => {
  it('writes one rule per state that has declarations, in the order the cascade needs', () => {
    expect(statesCss('.b', rules)).toBe(
      '.b {\n  color: red;\n  transition: transform 0.15s;\n}\n\n.b:hover {\n  color: blue;\n}\n\n.b:focus-visible {\n  outline: 3px solid black;\n}',
    );
  });

  it('adds a reduced-motion rule that switches the transition off', () => {
    expect(statesCss('.b', { ...rules, reducedMotion: true })).toContain(
      '@media (prefers-reduced-motion: reduce) {\n  .b {\n    transition: none;\n  }\n}',
    );
  });
});

describe('previewStatesCss', () => {
  it('lets a class stand in for each state, so the preview can show them side by side', () => {
    const css = previewStatesCss('.b', rules);
    expect(css).toContain('.b:hover,.b.is-hover{color: blue;}');
    expect(css).toContain('.b:focus-visible,.b.is-focus{outline: 3px solid black;}');
    expect(css).not.toContain('is-active');
  });
});
