import { describe, expect, it } from 'vitest';
import { githubLinks, parseGitHubUrl } from './github';

const link = (input: string, label: string) => githubLinks(parseGitHubUrl(input)).find((l) => l.label === label)?.url;

describe('parseGitHubUrl', () => {
  it('reads a repository home page, with or without the scheme, www or .git', () => {
    for (const s of ['https://github.com/vitejs/vite', 'github.com/vitejs/vite/', 'http://www.github.com/vitejs/vite.git']) {
      expect(parseGitHubUrl(s)).toMatchObject({ owner: 'vitejs', repo: 'vite', kind: 'repo' });
    }
  });

  it('reads a file view with a line range', () => {
    expect(parseGitHubUrl('https://github.com/vitejs/vite/blob/main/packages/vite/package.json#L10-L20')).toEqual({
      owner: 'vitejs',
      repo: 'vite',
      kind: 'blob',
      ref: 'main',
      path: 'packages/vite/package.json',
      lines: { start: 10, end: 20 },
      refGuessed: true,
    });
  });

  it('reads a single line and a line range with columns', () => {
    expect(parseGitHubUrl('https://github.com/o/r/blob/v1.2.0/a.ts#L7').lines).toEqual({ start: 7, end: 7 });
    expect(parseGitHubUrl('https://github.com/o/r/blob/v1.2.0/a.ts#L7C3-L9C1').lines).toEqual({ start: 7, end: 9 });
  });

  it('reads a folder view and a branch with no path', () => {
    expect(parseGitHubUrl('https://github.com/o/r/tree/dev/src/lib')).toMatchObject({ kind: 'tree', ref: 'dev', path: 'src/lib' });
    expect(parseGitHubUrl('https://github.com/o/r/tree/dev')).toMatchObject({ kind: 'tree', ref: 'dev', path: '', refGuessed: false });
  });

  it('reads a raw file address, and its refs/heads form', () => {
    expect(parseGitHubUrl('https://raw.githubusercontent.com/o/r/main/docs/a.md')).toMatchObject({
      kind: 'raw',
      ref: 'main',
      path: 'docs/a.md',
      refGuessed: true,
    });
    expect(parseGitHubUrl('https://raw.githubusercontent.com/o/r/refs/heads/dev/docs/a.md')).toMatchObject({
      ref: 'dev',
      path: 'docs/a.md',
      refGuessed: true,
    });
  });

  it('reads clone addresses over SSH', () => {
    expect(parseGitHubUrl('git@github.com:o/my.repo.git')).toMatchObject({ owner: 'o', repo: 'my.repo', kind: 'repo' });
    expect(parseGitHubUrl('ssh://git@github.com/o/r.git')).toMatchObject({ owner: 'o', repo: 'r' });
  });

  it('reads commits, pull requests and issues', () => {
    expect(parseGitHubUrl('https://github.com/o/r/commit/3f2a9c1')).toMatchObject({ kind: 'commit', ref: '3f2a9c1' });
    expect(parseGitHubUrl('https://github.com/o/r/pull/42/files')).toMatchObject({ kind: 'pull', number: 42 });
    expect(parseGitHubUrl('https://github.com/o/r/issues/7')).toMatchObject({ kind: 'issue', number: 7 });
  });

  it('decodes escaped characters in the path', () => {
    expect(parseGitHubUrl('https://github.com/o/r/blob/main/My%20Notes.md').path).toBe('My Notes.md');
  });

  it('says what is wrong with an address it cannot read', () => {
    expect(() => parseGitHubUrl('https://gitlab.com/o/r')).toThrow(/not a GitHub address/);
    expect(() => parseGitHubUrl('https://github.com/o')).toThrow(/owner and a repository/);
    expect(() => parseGitHubUrl('https://gist.github.com/o/abc')).toThrow(/Gist/);
    expect(() => parseGitHubUrl('https://github.com/-bad-/r')).toThrow(/owner/);
  });
});

describe('githubLinks', () => {
  const file = 'https://github.com/o/r/blob/main/src/My App.ts#L3-L5';

  it('turns a file view into its raw address and back', () => {
    expect(link(file, 'Raw file')).toBe('https://raw.githubusercontent.com/o/r/main/src/My%20App.ts');
    expect(link('https://raw.githubusercontent.com/o/r/main/src/a.ts', 'File on GitHub')).toBe('https://github.com/o/r/blob/main/src/a.ts');
  });

  it('keeps the line range on the file view', () => {
    expect(link(file, 'File on GitHub')).toBe('https://github.com/o/r/blob/main/src/My%20App.ts#L3-L5');
  });

  it('gives clone addresses and a ZIP of the ref', () => {
    expect(link(file, 'Clone over HTTPS')).toBe('https://github.com/o/r.git');
    expect(link(file, 'Clone over SSH')).toBe('git@github.com:o/r.git');
    expect(link(file, 'ZIP of this ref')).toBe('https://github.com/o/r/archive/main.zip');
  });

  it('keeps the slash in a release tag', () => {
    expect(link('https://github.com/o/r/releases/tag/app/v2', 'ZIP of this ref')).toBe('https://github.com/o/r/archive/app/v2.zip');
  });

  it('offers no file links for a repository home page', () => {
    const labels = githubLinks(parseGitHubUrl('https://github.com/o/r')).map((l) => l.label);
    expect(labels).toEqual(['Repository', 'Clone over HTTPS', 'Clone over SSH']);
  });
});
