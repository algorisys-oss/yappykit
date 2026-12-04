import { describe, it, expect } from 'vitest';
import { processLines, shuffleInPlace, DEFAULT_LINE_OPTIONS, type LineOptions } from './lines';

const run = (text: string, opts: Partial<LineOptions>) => processLines(text, { ...DEFAULT_LINE_OPTIONS, ...opts });

describe('processLines', () => {
  it('changes nothing with every step off', () => {
    expect(run('b\n a \n\na', {}).text).toBe('b\n a \n\na');
  });

  it('runs the worked example: trim, drop blanks, dedupe ignoring case, sort A to Z', () => {
    const r = run('  pear\nApple\n\napple \nbanana\nPear', {
      trim: true, removeEmpty: true, dedupe: 'keep-first', ignoreCase: true, order: 'alpha',
    });
    expect(r.text).toBe('Apple\nbanana\npear');
    expect(r.removedDuplicates).toBe(2);
    expect(r.removedEmpty).toBe(1);
  });

  it('can keep the last of each duplicate instead of the first', () => {
    expect(run('a\nb\nA\nc', { dedupe: 'keep-last', ignoreCase: true }).text).toBe('b\nA\nc');
    expect(run('a\nb\nA\nc', { dedupe: 'keep-first' }).text).toBe('a\nb\nA\nc');
  });

  it('sorts naturally, so file10 comes after file9', () => {
    expect(run('file10\nfile9\nfile1', { order: 'alpha' }).text).toBe('file1\nfile10\nfile9');
    expect(run('file10\nfile9\nfile1', { order: 'natural' }).text).toBe('file1\nfile9\nfile10');
  });

  it('sorts by the first number on each line, lines with none last and in their order', () => {
    expect(run('b 10\nnone\na -2.5\nc 1,200\nz', { order: 'numeric' }).text).toBe('a -2.5\nb 10\nc 1,200\nnone\nz');
  });

  it('sorts by length, shortest first, and descending flips any sort', () => {
    expect(run('ccc\na\nbb', { order: 'length' }).text).toBe('a\nbb\nccc');
    expect(run('ccc\na\nbb', { order: 'length', descending: true }).text).toBe('ccc\nbb\na');
    expect(run('a\nc\nb', { order: 'alpha', descending: true }).text).toBe('c\nb\na');
  });

  it('reverses the order the lines are in', () => {
    expect(run('1\n3\n2', { order: 'reverse' }).text).toBe('2\n3\n1');
  });

  it('shuffles with the random source it is given, keeping every line', () => {
    const r = run('a\nb\nc\nd', { order: 'shuffle', random: () => 0 });
    expect(r.text.split('\n').sort()).toEqual(['a', 'b', 'c', 'd']);
    expect(r.text).toBe('b\nc\nd\na');
  });

  it('numbers the lines last, padded so the text lines up', () => {
    const text = Array.from({ length: 10 }, (_, i) => `l${i}`).join('\n');
    const out = run(text, { number: true }).text.split('\n');
    expect(out[0]).toBe(' 1. l0');
    expect(out[9]).toBe('10. l9');
  });

  it('keeps Windows line endings and a final line break', () => {
    expect(run('b\r\na\r\n', { order: 'alpha' }).text).toBe('a\r\nb\r\n');
  });

  it('treats an empty input as no lines', () => {
    expect(run('', { number: true }).text).toBe('');
  });
});

describe('shuffleInPlace', () => {
  it('can produce every order of three items', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 300; i++) seen.add(shuffleInPlace(['a', 'b', 'c']).join(''));
    expect(seen.size).toBe(6);
  });
});
