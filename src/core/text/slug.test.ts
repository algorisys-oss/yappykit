import { describe, it, expect } from 'vitest';
import { slugify, slugifyLines } from './slug';

describe('slugify', () => {
  it('lowercases, drops accents and joins words with hyphens', () => {
    expect(slugify('Hello, World!')).toBe('hello-world');
    expect(slugify('Crème Brûlée Recipe (2024)')).toBe('creme-brulee-recipe-2024');
    expect(slugify('  --Already--slugged--  ')).toBe('already-slugged');
  });

  it('spells out letters that have no accent to drop', () => {
    expect(slugify('Straße Ærø Łódź Œuvre')).toBe('strasse-aero-lodz-oeuvre');
    expect(slugify('Fish & Chips')).toBe('fish-and-chips');
  });

  it('removes apostrophes rather than splitting on them', () => {
    expect(slugify("Don't Stop Me Now")).toBe('dont-stop-me-now');
    expect(slugify('It’s here')).toBe('its-here');
  });

  it('keeps letters from scripts that have no Latin spelling', () => {
    expect(slugify('日本語 のガイド')).toBe('日本語-のガイド');
    expect(slugify('Привет мир')).toBe('привет-мир');
    expect(slugify('Мой путь')).toBe('мой-путь');
    expect(slugify('한국어 제목')).toBe('한국어-제목');
  });

  it('honours the separator, case and length options', () => {
    expect(slugify('Hello World', { separator: '_' })).toBe('hello_world');
    expect(slugify('Hello World', { lowercase: false })).toBe('Hello-World');
    // Cut at a word boundary, never mid-word, and never ending on a separator.
    expect(slugify('the quick brown fox jumps', { maxLength: 16 })).toBe('the-quick-brown');
    expect(slugify('supercalifragilistic', { maxLength: 5 })).toBe('super');
  });
});

describe('slugifyLines', () => {
  it('makes one slug per line and skips blank lines', () => {
    expect(slugifyLines('First Post\n\nSecond Post!\n')).toBe('first-post\nsecond-post');
  });
});
