import { describe, it, expect } from 'vitest';
import { GIT_COMMANDS } from './git-commands';
import { searchReference } from './search';

describe('the git command reference', () => {
  it('has about 45 commands with unique ids, each a git command with an explanation', () => {
    expect(GIT_COMMANDS.length).toBeGreaterThanOrEqual(45);
    const ids = GIT_COMMANDS.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const e of GIT_COMMANDS) {
      expect(e.code, e.id).toMatch(/^git /m);
      expect(e.text?.length ?? 0, e.id).toBeGreaterThan(20);
    }
  });

  it('groups them, with the groups kept together', () => {
    const order = GIT_COMMANDS.map((e) => e.group);
    const seen: string[] = [];
    for (const g of order) if (seen[seen.length - 1] !== g) seen.push(g!);
    expect(new Set(seen).size).toBe(seen.length);
    expect(seen).toEqual(['Setup', 'Everyday', 'Branches', 'Remotes', 'History', 'Stash', 'Undo recipes']);
  });

  it('has the undo recipes people search for', () => {
    const find = (q: string) => searchReference(GIT_COMMANDS, q).map((e) => e.id);
    expect(find('wrong branch')).toContain('undo-wrong-branch');
    expect(find('undo last commit keep changes')).toContain('undo-last-commit-keep');
    expect(find('deleted branch')).toContain('undo-deleted-branch');
    expect(find('unstage')).toContain('undo-unstage');
    expect(find('discard local changes')).toContain('undo-discard');
    expect(find('amend message')).toContain('undo-amend-message');
    expect(find('pushed revert')).toContain('undo-pushed');
  });

  it('uses the safe forms: restore and switch, and force-with-lease rather than --force', () => {
    const all = GIT_COMMANDS.map((e) => e.code).join('\n');
    expect(all).not.toMatch(/push (-f|--force)(\s|$)/);
    expect(all).toContain('git restore --staged');
    expect(all).toContain('git switch -c');
  });
});
