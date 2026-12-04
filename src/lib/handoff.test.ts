import { describe, it, expect } from 'vitest';
import { accepts } from './handoff';

describe('accepts', () => {
  const pdf = { name: 'Report.PDF', type: 'application/pdf' };
  const jpg = { name: 'a.jpg', type: 'image/jpeg' };

  it('admits anything when the input names no types', () => {
    expect(accepts('', pdf)).toBe(true);
  });

  it('matches extensions without regard to case', () => {
    expect(accepts('.pdf', pdf)).toBe(true);
    expect(accepts('.md,.txt', pdf)).toBe(false);
  });

  it('matches wildcard and exact media types', () => {
    expect(accepts('image/*', jpg)).toBe(true);
    expect(accepts('image/*', pdf)).toBe(false);
    expect(accepts('application/pdf, .pdf', pdf)).toBe(true);
  });
});
