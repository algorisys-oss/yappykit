import { describe, it, expect } from 'vitest';
import { encodeMorse, decodeMorse } from './morse';
import { DecodeError } from './decode-error';

describe('encodeMorse', () => {
  it('spaces letters with one space and words with a slash', () => {
    expect(encodeMorse('SOS')).toBe('... --- ...');
    expect(encodeMorse('Hello world')).toBe('.... . .-.. .-.. --- / .-- --- .-. .-.. -..');
  });

  it('knows digits and the common punctuation', () => {
    expect(encodeMorse('73!')).toBe('--... ...-- -.-.--');
    expect(encodeMorse('a.b,c?')).toBe('.- .-.-.- -... --..-- -.-. ..--..');
    expect(encodeMorse('me@x.com')).toBe('-- . .--.-. -..- .-.-.- -.-. --- --');
  });

  it('drops accents, since Morse has no case and few accented letters', () => {
    expect(encodeMorse('Café')).toBe('-.-. .- ..-. .');
  });

  it('keeps line breaks', () => {
    expect(encodeMorse('hi\nyo')).toBe('.... ..\n-.-- ---');
  });

  it('names the character it cannot send', () => {
    expect(() => encodeMorse('hi #1')).toThrow(DecodeError);
    expect(() => encodeMorse('hi #1')).toThrow(/"#" at position 4 has no Morse code/);
  });
});

describe('decodeMorse', () => {
  it('reads letters, slash-separated words and lines', () => {
    expect(decodeMorse('.... . .-.. .-.. --- / .-- --- .-. .-.. -..')).toBe('HELLO WORLD');
    expect(decodeMorse('.... ..\n-.-- ---')).toBe('HI\nYO');
  });

  it('accepts the other ways dots, dashes and word gaps get typed', () => {
    expect(decodeMorse('··· −−− ···')).toBe('SOS');
    expect(decodeMorse('... ___ ...')).toBe('SOS');
    expect(decodeMorse('.... ..   -.-- ---')).toBe('HI YO');
    expect(decodeMorse('.... .. | -.-- ---')).toBe('HI YO');
  });

  it('round-trips', () => {
    expect(decodeMorse(encodeMorse('call me at 5, ok?'))).toBe('CALL ME AT 5, OK?');
  });

  it('names a code that is not a letter, and a character that is not Morse', () => {
    expect(() => decodeMorse('... ........ ...')).toThrow(/"\.\.\.\.\.\.\.\." at position 5 is not a Morse letter/);
    expect(() => decodeMorse('.-x')).toThrow(/"x" at position 3 is not a dot, a dash or a space/);
  });
});
