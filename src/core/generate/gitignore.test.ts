import { describe, it, expect } from 'vitest';
import { GITIGNORE_TEMPLATES, combineGitignore } from './gitignore';

describe('gitignore templates', () => {
  it('has unique ids and no empty template', () => {
    const ids = GITIGNORE_TEMPLATES.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const t of GITIGNORE_TEMPLATES) expect(t.patterns.length, t.id).toBeGreaterThan(2);
  });

  it('writes each chosen template under its own heading, in the order chosen', () => {
    const out = combineGitignore(['macos', 'node']);
    expect(out.indexOf('# macOS')).toBeLessThan(out.indexOf('# Node'));
    expect(out).toContain('.DS_Store');
    expect(out).toContain('node_modules/');
    expect(out.endsWith('\n')).toBe(true);
  });

  it('writes a pattern once even when two templates both ask for it', () => {
    // Next.js repeats Node's node_modules/ and .env lines.
    const out = combineGitignore(['node', 'nextjs']);
    expect(out.split('\n').filter((l) => l === 'node_modules/')).toHaveLength(1);
    expect(out.split('\n').filter((l) => l === '.env')).toHaveLength(1);
  });

  it('adds the user’s own lines at the end, also without repeats', () => {
    const out = combineGitignore(['node'], 'secrets/\nnode_modules/');
    expect(out.trimEnd().endsWith('# Your own\nsecrets/')).toBe(true);
  });

  it('gives nothing for nothing', () => {
    expect(combineGitignore([])).toBe('');
  });
});
