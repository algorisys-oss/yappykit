import { describe, it, expect } from 'vitest';
import { convertCase, splitWords, CASES } from './case';

describe('splitWords', () => {
  it('splits on separators, spaces and camel humps', () => {
    expect(splitWords('hello world')).toEqual(['hello', 'world']);
    expect(splitWords('hello_world-again.now/then')).toEqual(['hello', 'world', 'again', 'now', 'then']);
    expect(splitWords('helloWorld')).toEqual(['hello', 'World']);
    expect(splitWords('XMLHttpRequest')).toEqual(['XML', 'Http', 'Request']);
    expect(splitWords('  --leading and trailing__ ')).toEqual(['leading', 'and', 'trailing']);
  });

  it('keeps digits with the word they touch and handles accented letters', () => {
    expect(splitWords('version2Beta')).toEqual(['version2', 'Beta']);
    expect(splitWords('crèmeBrûlée')).toEqual(['crème', 'Brûlée']);
    expect(splitWords('')).toEqual([]);
  });
});

describe('convertCase', () => {
  const src = 'XMLHttpRequest user_id';
  it('writes every identifier style', () => {
    expect(convertCase(src, 'camel')).toBe('xmlHttpRequestUserId');
    expect(convertCase(src, 'pascal')).toBe('XmlHttpRequestUserId');
    expect(convertCase(src, 'snake')).toBe('xml_http_request_user_id');
    expect(convertCase(src, 'constant')).toBe('XML_HTTP_REQUEST_USER_ID');
    expect(convertCase(src, 'kebab')).toBe('xml-http-request-user-id');
    expect(convertCase(src, 'dot')).toBe('xml.http.request.user.id');
    expect(convertCase(src, 'path')).toBe('xml/http/request/user/id');
  });

  it('converts each line on its own, so a list of names stays a list', () => {
    expect(convertCase('first name\nlast name\n', 'camel')).toBe('firstName\nlastName\n');
    expect(convertCase('a b\r\nc d', 'snake')).toBe('a_b\r\nc_d');
  });

  it('writes title case with small words kept small, except first and last', () => {
    expect(convertCase('the lord of the rings', 'title')).toBe('The Lord of the Rings');
    expect(convertCase('what are you looking at', 'title')).toBe('What Are You Looking At');
    expect(convertCase('a tale OF two cities', 'title')).toBe('A Tale of Two Cities');
  });

  it('writes sentence case: lower, then a capital after each full stop', () => {
    expect(convertCase('HELLO THERE. how ARE you? i am fine!', 'sentence')).toBe(
      'Hello there. How are you? I am fine!',
    );
  });

  it('keeps prose punctuation in title and sentence case', () => {
    expect(convertCase("don't stop-me now", 'title')).toBe("Don't Stop-Me Now");
  });

  it('writes upper and lower case', () => {
    expect(convertCase('Straße ok', 'upper')).toBe('STRASSE OK');
    expect(convertCase('ÉCOLE', 'lower')).toBe('école');
  });

  it('lists all eleven cases with labels', () => {
    expect(CASES.map((c) => c.id)).toEqual([
      'camel', 'pascal', 'snake', 'constant', 'kebab', 'dot', 'path', 'title', 'sentence', 'upper', 'lower',
    ]);
  });
});
