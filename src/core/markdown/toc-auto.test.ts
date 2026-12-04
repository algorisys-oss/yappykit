import { describe, it, expect } from 'vitest';
import { autoToc } from './toc-auto';

const doc = '# Guide\n\n## Install\n\n### From npm\n\n#### Detail\n\n## Use';

describe('autoToc', () => {
  it('skips a single title heading and lists what is under it', () => {
    expect(autoToc(doc, { depth: 'subsections', ordered: false })).toBe('- [Install](#install)\n  - [From npm](#from-npm)\n- [Use](#use)');
    expect(autoToc(doc, { depth: 'sections', ordered: false })).toBe('- [Install](#install)\n- [Use](#use)');
    expect(autoToc(doc, { depth: 'all', ordered: true })).toBe(
      '1. [Install](#install)\n   1. [From npm](#from-npm)\n      1. [Detail](#detail)\n2. [Use](#use)',
    );
  });

  it('starts from the top level when the document has several top-level headings', () => {
    expect(autoToc('# One\n\n## a\n\n# Two', { depth: 'sections', ordered: false })).toBe('- [One](#one)\n- [Two](#two)');
  });

  it('starts from the highest level used when there is no # heading', () => {
    expect(autoToc('### a\n\n#### b', { depth: 'subsections', ordered: false })).toBe('- [a](#a)\n  - [b](#b)');
  });

  it('is empty when there are no headings', () => {
    expect(autoToc('just text', { depth: 'all', ordered: false })).toBe('');
  });
});
