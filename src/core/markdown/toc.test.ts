import { describe, it, expect } from 'vitest';
import { markdownToc } from './toc';

const DOC = `# Guide

Intro.

## Install **fast**

### From \`npm\`

\`\`\`sh
# not a heading
\`\`\`

Usage
-----

## [Links](https://x.dev) & more
`;

describe('markdownToc', () => {
  it('lists the headings as nested links, skipping code blocks', () => {
    expect(markdownToc(DOC, { minLevel: 2, maxLevel: 3, ordered: false })).toBe(
      [
        '- [Install fast](#install-fast)',
        '  - [From npm](#from-npm)',
        '- [Usage](#usage)',
        '- [Links & more](#links--more)',
      ].join('\n'),
    );
  });

  it('can number the entries and include the title', () => {
    expect(markdownToc(DOC, { minLevel: 1, maxLevel: 2, ordered: true })).toBe(
      [
        '1. [Guide](#guide)',
        '   1. [Install fast](#install-fast)',
        '   2. [Usage](#usage)',
        '   3. [Links & more](#links--more)',
      ].join('\n'),
    );
  });

  it('gives a heading that repeats the same anchor GitHub would', () => {
    expect(markdownToc('## A\n## A', { minLevel: 1, maxLevel: 6, ordered: false })).toBe('- [A](#a)\n- [A](#a-1)');
  });

  it('returns nothing for a document with no headings in range', () => {
    expect(markdownToc('just text', { minLevel: 1, maxLevel: 6, ordered: false })).toBe('');
  });
});
