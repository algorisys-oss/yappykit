import { describe, it, expect } from 'vitest';
import { parseUrl, parseGitHub } from './parse';

describe('parsing a URL', () => {
  it('splits a full URL into its parts', () => {
    const r = parseUrl('https://user:pa%20ss@shop.example.com:8443/en/caf%C3%A9/menu?q=red+shoes&q=blue#top');
    expect(r.assumedScheme).toBe(false);
    expect(r.parts).toMatchObject({
      protocol: 'https:',
      username: 'user',
      password: 'pa ss',
      host: 'shop.example.com:8443',
      hostname: 'shop.example.com',
      port: '8443',
      defaultPort: '443',
      pathname: '/en/caf%C3%A9/menu',
      search: '?q=red+shoes&q=blue',
      hash: '#top',
      origin: 'https://shop.example.com:8443',
    });
    expect(r.segments).toEqual(['en', 'café', 'menu']);
    expect(r.query.map((p) => [p.key, p.value, p.repeated])).toEqual([
      ['q', 'red shoes', true],
      ['q', 'blue', true],
    ]);
  });

  it('notes the default port when none is written', () => {
    const r = parseUrl('http://example.com/');
    expect(r.parts.port).toBe('');
    expect(r.parts.defaultPort).toBe('80');
  });

  it('assumes https:// for a bare host, and says so', () => {
    const r = parseUrl('example.com/x');
    expect(r.assumedScheme).toBe(true);
    expect(r.parts.href).toBe('https://example.com/x');
  });

  it('lowercases the host and turns an IDN into punycode, as the browser does', () => {
    expect(parseUrl('https://BÜCHER.example/').parts.hostname).toBe('xn--bcher-kva.example');
  });

  it('explains input that is not a URL', () => {
    expect(() => parseUrl('http://exa mple.com')).toThrow(/is not a valid URL/);
    expect(() => parseUrl('   ')).toThrow(/Paste a URL/);
  });
});

describe('reading a GitHub URL', () => {
  const gh = (s: string) => parseGitHub(new URL(s));

  it('ignores hosts that are not GitHub', () => {
    expect(gh('https://gitlab.com/a/b')).toBeNull();
  });

  it('reads a repository home page', () => {
    expect(gh('https://github.com/solidjs/solid')).toEqual({
      kind: 'repository',
      owner: 'solidjs',
      repo: 'solid',
      links: {
        repository: 'https://github.com/solidjs/solid',
        cloneHttps: 'https://github.com/solidjs/solid.git',
        cloneSsh: 'git@github.com:solidjs/solid.git',
        zip: 'https://github.com/solidjs/solid/archive/HEAD.zip',
      },
    });
  });

  it('strips .git from a clone URL', () => {
    expect(gh('https://github.com/solidjs/solid.git')).toMatchObject({ kind: 'repository', repo: 'solid' });
  });

  it('reads a file view, with raw and ZIP links for its ref', () => {
    expect(gh('https://github.com/solidjs/solid/blob/main/packages/solid/src/index.ts')).toMatchObject({
      kind: 'file',
      ref: 'main',
      path: 'packages/solid/src/index.ts',
      links: {
        raw: 'https://raw.githubusercontent.com/solidjs/solid/main/packages/solid/src/index.ts',
        zip: 'https://github.com/solidjs/solid/archive/main.zip',
      },
    });
  });

  it('reads a folder view', () => {
    expect(gh('https://github.com/solidjs/solid/tree/v1.8.0/packages')).toMatchObject({
      kind: 'folder',
      ref: 'v1.8.0',
      path: 'packages',
    });
  });

  it('reads a raw.githubusercontent.com link back to its file', () => {
    expect(gh('https://raw.githubusercontent.com/solidjs/solid/main/README.md')).toMatchObject({
      kind: 'raw file',
      owner: 'solidjs',
      repo: 'solid',
      ref: 'main',
      path: 'README.md',
      links: { file: 'https://github.com/solidjs/solid/blob/main/README.md' },
    });
  });

  it('reads issues, pull requests, commits and releases', () => {
    expect(gh('https://github.com/a/b/issues/42')).toMatchObject({ kind: 'issue', number: '42' });
    expect(gh('https://github.com/a/b/pull/7/files')).toMatchObject({ kind: 'pull request', number: '7' });
    expect(gh('https://github.com/a/b/commit/0123abc')).toMatchObject({ kind: 'commit', ref: '0123abc' });
    expect(gh('https://github.com/a/b/releases/tag/v2.0.0')).toMatchObject({ kind: 'release', ref: 'v2.0.0' });
  });

  it('reads a user page and a gist', () => {
    expect(gh('https://github.com/torvalds')).toEqual({ kind: 'user or organization', owner: 'torvalds', links: {} });
    expect(gh('https://gist.github.com/octocat/6cad326836d38bd3a7ae')).toMatchObject({
      kind: 'gist',
      owner: 'octocat',
      id: '6cad326836d38bd3a7ae',
      links: { cloneHttps: 'https://gist.github.com/6cad326836d38bd3a7ae.git' },
    });
  });
});
