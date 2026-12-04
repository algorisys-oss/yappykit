import { describe, it, expect } from 'vitest';
import {
  addLineNumbers,
  checkLineInput,
  countLines,
  editedLines,
  MAX_LINE_INPUT_CHARS,
  movedLines,
  nLines,
  removeLineNumbers,
  squeezeBlankLines,
  trimLines,
} from './line-tools';

describe('checkLineInput', () => {
  it('lets text up to the cap through', () => {
    expect(() => checkLineInput('a'.repeat(MAX_LINE_INPUT_CHARS))).not.toThrow();
  });

  it('refuses more than the cap, saying how big it is and what to do', () => {
    expect(() => checkLineInput('a'.repeat(1_400_000))).toThrow(
      'That is 1.4 MB of text. This tool takes up to 1 MB at a time: split it and run it in parts.',
    );
  });
});

describe('countLines', () => {
  it('counts lines the way the line tools split them, ignoring one final line break', () => {
    expect(countLines('')).toBe(0);
    expect(countLines('a')).toBe(1);
    expect(countLines('a\nb\n')).toBe(2);
    expect(countLines('a\r\n\r\nb')).toBe(3);
  });
});

describe('trimLines', () => {
  it('trims spaces and tabs from both ends of every line, keeping the line breaks', () => {
    expect(trimLines('  a  \n\tb\t\r\nc', 'both')).toBe('a\nb\r\nc');
  });

  it('can trim only the start or only the end', () => {
    expect(trimLines('  a  \n  b  ', 'start')).toBe('a  \nb  ');
    expect(trimLines('  a  \n  b  ', 'end')).toBe('  a\n  b');
  });

  it('leaves no-break spaces alone, since they are usually there on purpose', () => {
    expect(trimLines(' a ', 'both')).toBe(' a');
  });

  it('keeps a final line break', () => {
    expect(trimLines(' a \n', 'both')).toBe('a\n');
  });
});

describe('squeezeBlankLines', () => {
  it('leaves one blank line between paragraphs and none at the ends', () => {
    expect(squeezeBlankLines('\n\none\n\n\n\ntwo\nthree\n \t\n\n')).toBe('one\n\ntwo\nthree');
  });

  it('keeps Windows line breaks', () => {
    expect(squeezeBlankLines('a\r\n\r\n\r\nb')).toBe('a\r\n\r\nb');
  });
});

describe('addLineNumbers', () => {
  it('numbers from 1 with ". " by default, with no padding', () => {
    expect(addLineNumbers('a\nb', {})).toBe('1. a\n2. b');
  });

  it('starts at any whole number and uses any separator', () => {
    expect(addLineNumbers('a\nb', { start: 9, separator: ') ' })).toBe('9) a\n10) b');
  });

  it('pads with spaces or zeros so the numbers line up', () => {
    const ten = Array.from({ length: 10 }, (_, i) => String.fromCharCode(97 + i)).join('\n');
    expect(addLineNumbers(ten, { pad: 'spaces' }).split('\n').slice(8, 10)).toEqual([' 9. i', '10. j']);
    expect(addLineNumbers(ten, { pad: 'zeros' }).split('\n')[0]).toBe('01. a');
  });

  it('pads to the widest number when counting down through zero', () => {
    expect(addLineNumbers('a\nb\nc', { start: -1, pad: 'spaces' })).toBe('-1. a\n 0. b\n 1. c');
  });

  it('keeps line breaks and the final break, numbering blank lines too', () => {
    expect(addLineNumbers('a\r\n\r\nb\r\n', {})).toBe('1. a\r\n2. \r\n3. b\r\n');
  });
});

describe('removeLineNumbers', () => {
  it('removes the numbers addLineNumbers adds, whatever the separator', () => {
    expect(removeLineNumbers(' 9. a\n10) b\n11: c\n12\td\n[13] e\n14 - f\n15 | g')).toBe('a\nb\nc\nd\ne\nf\ng');
  });

  it('takes only one space after a bracketed number, so indentation survives', () => {
    expect(removeLineNumbers('(1)   x\n[2]   y')).toBe('  x\n  y');
  });

  it('removes leading zeros and a bare space after the number', () => {
    expect(removeLineNumbers('01 a\n02 b')).toBe('a\nb');
  });

  it('leaves lines that do not start with a number alone', () => {
    expect(removeLineNumbers('1. a\nno number\n3.5 is not a line number')).toBe('a\nno number\n3.5 is not a line number');
  });

  it('round-trips with addLineNumbers', () => {
    const text = '  indented\n\nlast';
    expect(removeLineNumbers(addLineNumbers(text, { pad: 'spaces', separator: ' | ' }))).toBe(text);
  });
});

describe('editedLines and movedLines', () => {
  it('counts the output lines whose text was not in the input', () => {
    expect(editedLines(' a\nb\n c', 'a\nb\nc')).toBe(2);
    expect(editedLines('a\nb', 'b\na')).toBe(0);
  });

  it('matches repeated lines one for one', () => {
    expect(editedLines('a\nb', 'a\na')).toBe(1);
  });

  it('counts the places where the line differs from the one there before', () => {
    expect(movedLines('a\nb\nc', 'c\nb\na')).toBe(2);
    expect(movedLines('a\nb\nc', 'a\nb\nc')).toBe(0);
  });
});

describe('nLines', () => {
  it('says "1 line" and "1,200 lines"', () => {
    expect(nLines(1)).toBe('1 line');
    expect(nLines(1200)).toBe('1,200 lines');
    expect(nLines(0)).toBe('0 lines');
  });
});
