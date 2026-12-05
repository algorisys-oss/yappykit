import { describe, it, expect } from 'vitest';
import { flattenOutline, type OutlineNode } from './outline';

const tree: OutlineNode[] = [
  { title: 'Intro', page: 1, items: [] },
  {
    title: 'Methods',
    page: 3,
    items: [
      { title: 'Data', page: 3, items: [{ title: 'Deep', page: 4, items: [] }] },
      { title: '  Broken link  ', page: null, items: [] },
    ],
  },
];

describe('flattenOutline', () => {
  it('lists entries in reading order with their depth', () => {
    expect(flattenOutline(tree)).toEqual([
      { title: 'Intro', page: 1, depth: 0 },
      { title: 'Methods', page: 3, depth: 0 },
      { title: 'Data', page: 3, depth: 1 },
      { title: 'Deep', page: 4, depth: 2 },
      { title: 'Broken link', page: null, depth: 1 },
    ]);
  });

  it('stops at the depth limit', () => {
    expect(flattenOutline(tree, 2).map((r) => r.title)).not.toContain('Deep');
  });

  it('names an untitled entry', () => {
    expect(flattenOutline([{ title: '', page: 2, items: [] }])[0]!.title).toBe('Untitled');
  });

  it('is empty when there is no outline', () => {
    expect(flattenOutline([])).toEqual([]);
  });
});
