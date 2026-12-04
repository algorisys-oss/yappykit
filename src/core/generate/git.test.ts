// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { branchName, conventionalCommit, COMMIT_TYPES } from './git';

describe('branchName', () => {
  it('joins type, ticket and a slug of the description', () => {
    expect(branchName({ type: 'feature', ticket: 'PROJ-123', description: 'Add login page' })).toBe(
      'feature/PROJ-123-add-login-page',
    );
  });

  it('drops accents, punctuation and filler, and keeps the ticket as typed', () => {
    expect(branchName({ type: 'bugfix', ticket: '#42', description: 'Fix: crash when café name has "quotes"!' })).toBe(
      'bugfix/42-fix-crash-when-cafe-name-has-quotes',
    );
  });

  it('can lower-case the ticket and use underscores', () => {
    expect(
      branchName({ type: 'chore', ticket: 'ABC-9', description: 'bump deps', lowerTicket: true, separator: '_' }),
    ).toBe('chore/abc-9_bump_deps');
  });

  it('works without a type or a ticket', () => {
    expect(branchName({ type: '', ticket: '', description: 'Spike: try Vite 7' })).toBe('spike-try-vite-7');
  });

  it('cuts long descriptions at a word, not mid-word', () => {
    const name = branchName({
      type: 'feature',
      ticket: 'X-1',
      description: 'make the settings page remember the last tab the user opened across sessions',
      maxLength: 40,
    });
    expect(name.length).toBeLessThanOrEqual(40);
    expect(name).toBe('feature/X-1-make-the-settings-page');
  });

  it('never produces a name git refuses', () => {
    const tricky = ['..double..dots..', 'ends with .lock', 'a~b^c:d?e*f[g\\h', '-leading dash', '@{weird}', 'trailing.', '   '];
    for (const description of tricky) {
      const name = branchName({ type: 'feature', ticket: '', description });
      if (name === '') continue;
      expect(() => execFileSync('git', ['check-ref-format', '--branch', name]), name).not.toThrow();
    }
  });
});

describe('conventionalCommit', () => {
  it('writes the header in the spec’s shape', () => {
    expect(conventionalCommit({ type: 'feat', scope: 'api', description: 'add search endpoint' }).message).toBe(
      'feat(api): add search endpoint',
    );
  });

  it('marks a breaking change with ! and a BREAKING CHANGE footer', () => {
    const c = conventionalCommit({
      type: 'refactor',
      scope: '',
      description: 'drop Node 18 support',
      body: 'Node 18 left LTS in April 2025.',
      breaking: 'Node 20 or later is now required.',
      footers: 'Closes #812',
    });
    expect(c.message).toBe(
      'refactor!: drop Node 18 support\n\nNode 18 left LTS in April 2025.\n\nBREAKING CHANGE: Node 20 or later is now required.\nCloses #812',
    );
  });

  it('wraps the body at 72 columns and keeps blank lines between paragraphs', () => {
    const body = `${'word '.repeat(20).trim()}\n\nsecond paragraph`;
    const lines = conventionalCommit({ type: 'docs', scope: '', description: 'x', body }).message.split('\n');
    expect(Math.max(...lines.map((l) => l.length))).toBeLessThanOrEqual(72);
    expect(lines).toContain('');
    expect(lines.at(-1)).toBe('second paragraph');
  });

  it('warns about the usual mistakes without refusing to write the message', () => {
    const c = conventionalCommit({ type: 'feat', scope: '', description: 'Added a really long header that goes on and on past the limit of git log.' });
    expect(c.warnings).toEqual([
      'The header is 79 characters; keep it to 72 or fewer so it is not cut off in git log and on GitHub.',
      'Most projects write the description in the imperative: "add", not "added".',
      'Leave the full stop off the end of the description.',
    ]);
    expect(c.message.startsWith('feat: Added')).toBe(true);
  });

  it('asks for a description before writing anything', () => {
    expect(conventionalCommit({ type: 'fix', scope: '', description: '  ' })).toEqual({
      message: '',
      warnings: ['Write a short description of the change.'],
    });
  });

  it('offers the standard types', () => {
    expect(COMMIT_TYPES.map((t) => t.value)).toEqual(['feat', 'fix', 'docs', 'style', 'refactor', 'perf', 'test', 'build', 'ci', 'chore', 'revert']);
  });
});
