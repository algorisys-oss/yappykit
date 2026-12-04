import { describe, it, expect } from 'vitest';
import { FormatError } from '../format/format-error';
import { jsonToYaml, MAX_YAML_CHARS, yamlToJson } from './yaml-convert';

describe('YAML to JSON', () => {
  it('converts a mapping with nested lists', () => {
    expect(yamlToJson('name: web\nports:\n  - 80\n  - 443\nenv:\n  DEBUG: false\n').json).toBe(
      '{\n  "name": "web",\n  "ports": [\n    80,\n    443\n  ],\n  "env": {\n    "DEBUG": false\n  }\n}',
    );
  });
  it('indents by 4 or writes one line', () => {
    expect(yamlToJson('a: 1', { indent: 4 }).json).toBe('{\n    "a": 1\n}');
    expect(yamlToJson('a: [1, 2]', { indent: 0 }).json).toBe('{"a":[1,2]}');
  });
  it('reads YAML 1.2 by default, where yes and on are text', () => {
    expect(yamlToJson('a: yes\non: push', { indent: 0 }).json).toBe('{"a":"yes","on":"push"}');
  });
  it('reads yes, no, on and off as booleans when asked for YAML 1.1', () => {
    expect(yamlToJson('a: yes\nb: off', { indent: 0, yaml11: true }).json).toBe('{"a":true,"b":false}');
  });
  it('resolves anchors and merge keys', () => {
    expect(yamlToJson('base: &b\n  x: 1\nother:\n  <<: *b\n  z: 2', { indent: 0 }).json).toBe(
      '{"base":{"x":1},"other":{"x":1,"z":2}}',
    );
  });
  it('reads a bare y as true under YAML 1.1, even as a key', () => {
    expect(yamlToJson('y: 1', { indent: 0, yaml11: true }).json).toBe('{"true":1}');
  });
  it('turns several documents into an array, and says so', () => {
    const r = yamlToJson('a: 1\n---\nb: 2\n', { indent: 0 });
    expect(r.json).toBe('[{"a":1},{"b":2}]');
    expect(r.documents).toBe(2);
    expect(r.warnings).toEqual(['There are 2 YAML documents, so the JSON is an array with one item per document.']);
  });
  it('keeps every digit of an integer too large for a JavaScript number', () => {
    expect(yamlToJson('id: 12345678901234567890', { indent: 0 }).json).toBe('{"id":12345678901234567890}');
  });
  it('warns that infinity and NaN have no JSON form', () => {
    const r = yamlToJson('a: .inf\nb: .nan', { indent: 0 });
    expect(r.json).toBe('{"a":null,"b":null}');
    expect(r.warnings).toEqual(['2 values (.inf, -.inf or .nan) have no JSON form and were written as null.']);
  });
  it('reports a syntax error with its line and column', () => {
    expect(() => yamlToJson('a: [1, 2\nb: 3\n')).toThrow(FormatError);
    expect(() => yamlToJson('a: [1, 2\nb: 3\n')).toThrow(/^Line 2, column 1: /);
  });
  it('rejects duplicate keys, which JSON would silently collapse', () => {
    expect(() => yamlToJson('a: 1\na: 2\n')).toThrow('Line 2, column 1: Map keys must be unique');
  });
  it('says when there is no data, only comments', () => {
    expect(() => yamlToJson('# nothing here\n')).toThrow('There is no YAML data here, only comments or blank lines.');
  });
  it('refuses input past the cap', () => {
    expect(() => yamlToJson('a'.repeat(MAX_YAML_CHARS + 1))).toThrow(/This tool takes up to 500 KB/);
  });
});

describe('JSON to YAML', () => {
  it('writes block YAML', () => {
    expect(jsonToYaml('{"name":"web","ports":[80,443],"env":{"DEBUG":false}}').yaml).toBe(
      'name: web\nports:\n  - 80\n  - 443\nenv:\n  DEBUG: false\n',
    );
  });
  it('quotes text that a YAML 1.1 reader would take as a boolean, number, date or null', () => {
    expect(jsonToYaml('{"country":"NO","answer":"yes","version":"1.0","day":"2024-01-01","zip":"0123","none":"null"}').yaml).toBe(
      'country: "NO"\nanswer: "yes"\nversion: "1.0"\nday: "2024-01-01"\nzip: "0123"\nnone: "null"\n',
    );
  });
  it('quotes a bare y or n key, which a YAML 1.1 reader takes as a boolean', () => {
    expect(jsonToYaml('{"y":1,"n":2}').yaml).toBe('"y": 1\n"n": 2\n');
  });
  it('indents by 4 when asked', () => {
    expect(jsonToYaml('{"a":{"b":1}}', { indent: 4 }).yaml).toBe('a:\n    b: 1\n');
  });
  it('explains invalid JSON with its line and column', () => {
    expect(() => jsonToYaml('{\n  "a": 1,\n}')).toThrow(/^Line 2, column 9: Trailing comma/);
  });
  it('keeps every digit of an integer too large for a JavaScript number', () => {
    expect(jsonToYaml('{"id":12345678901234567890,"neg":-98765432109876543210}').yaml).toBe(
      'id: 12345678901234567890\nneg: -98765432109876543210\n',
    );
  });
  it('keeps keys in the order they were written, numeric-looking ones included', () => {
    expect(jsonToYaml('{"b":1,"10":2,"a":3,"2":4}').yaml).toBe('b: 1\n"10": 2\na: 3\n"2": 4\n');
  });
  it('warns when a decimal has more digits than a JavaScript number holds', () => {
    const r = jsonToYaml('{"tenth":0.1000000000000000055511151231257827,"half":0.5}');
    expect(r.yaml).toBe('tenth: 0.1\nhalf: 0.5\n');
    expect(r.warnings).toEqual(['1 number has more digits than a JavaScript number holds and was rounded: 0.1000000000000000055511151231257827.']);
  });
  it('refuses input past the cap', () => {
    expect(() => jsonToYaml(' '.repeat(MAX_YAML_CHARS + 1))).toThrow(/This tool takes up to 500 KB/);
  });
});
