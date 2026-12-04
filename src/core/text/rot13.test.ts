import { describe, it, expect } from 'vitest';
import { rot13, rot47 } from './rot13';

describe('rot13', () => {
  it('shifts letters by 13 and leaves everything else alone', () => {
    expect(rot13('Hello, World!')).toBe('Uryyb, Jbeyq!');
    expect(rot13('Why did the chicken cross the road? 123 é')).toBe('Jul qvq gur puvpxra pebff gur ebnq? 123 é');
  });

  it('is its own inverse', () => {
    const s = 'The Quick Brown Fox Jumps Over The Lazy Dog';
    expect(rot13(rot13(s))).toBe(s);
  });
});

describe('rot47', () => {
  it('rotates every printable ASCII character, digits and symbols included', () => {
    expect(rot47('Hello, World!')).toBe('w6==@[ (@C=5P');
    expect(rot47('a1~')).toBe('2`O');
    expect(rot47(rot47('x = 42; // é'))).toBe('x = 42; // é');
  });
});
