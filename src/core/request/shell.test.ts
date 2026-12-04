import { describe, it, expect } from 'vitest';
import { splitShellWords, ShellParseError } from './shell';

describe('splitShellWords', () => {
  it('splits on whitespace', () => {
    expect(splitShellWords('curl  -s\thttps://a.b')).toEqual(['curl', '-s', 'https://a.b']);
  });

  it('keeps single-quoted text literal, backslashes included', () => {
    expect(splitShellWords(`curl -H 'X-A: a b\\n'`)).toEqual(['curl', '-H', 'X-A: a b\\n']);
  });

  it('honours only the shell escapes inside double quotes', () => {
    expect(splitShellWords('echo "say \\"hi\\" \\\\ \\$HOME \\n"')).toEqual(['echo', 'say "hi" \\ $HOME \\n']);
  });

  it("decodes ANSI-C $'...' strings, as browsers write them when copying a request", () => {
    expect(splitShellWords("curl --data-raw $'{\"a\":\"it\\'s\\n\\u00e9\\x41\"}'")).toEqual([
      'curl',
      '--data-raw',
      '{"a":"it\'s\né' + 'A"}',
    ]);
  });

  it('joins pieces of one word that are quoted differently', () => {
    expect(splitShellWords(`a'b c'"d e"f`)).toEqual(['ab cd ef']);
  });

  it('treats backslash-newline as a line continuation, with or without CR', () => {
    expect(splitShellWords('curl \\\n  -X POST \\\r\n  https://x')).toEqual(['curl', '-X', 'POST', 'https://x']);
  });

  it('escapes a single character outside quotes', () => {
    expect(splitShellWords('a\\ b c')).toEqual(['a b', 'c']);
  });

  it('keeps an empty quoted word', () => {
    expect(splitShellWords(`-d ''`)).toEqual(['-d', '']);
  });

  it('reports an unclosed quote with where it started', () => {
    expect(() => splitShellWords(`curl -d 'abc`)).toThrow(ShellParseError);
    expect(() => splitShellWords(`curl -d 'abc`)).toThrow(/quote opened at position 9 is never closed/);
  });
});
