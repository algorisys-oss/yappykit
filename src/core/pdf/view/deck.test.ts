import { describe, it, expect } from 'vitest';
import { keyAction, clickAction, applyAction, formatElapsed } from './deck';

describe('keyAction', () => {
  it('moves forward on the keys a clicker or keyboard sends', () => {
    for (const k of ['ArrowRight', 'ArrowDown', ' ', 'PageDown', 'Enter']) expect(keyAction(k)).toBe('next');
  });

  it('moves back on the opposite keys', () => {
    for (const k of ['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace']) expect(keyAction(k)).toBe('prev');
  });

  it('jumps to the ends', () => {
    expect(keyAction('Home')).toBe('first');
    expect(keyAction('End')).toBe('last');
  });

  it('ignores other keys', () => {
    expect(keyAction('a')).toBeNull();
    expect(keyAction('Escape')).toBeNull();
  });
});

describe('clickAction', () => {
  it('goes back from the left quarter and forward elsewhere', () => {
    expect(clickAction(10, 1000)).toBe('prev');
    expect(clickAction(249, 1000)).toBe('prev');
    expect(clickAction(250, 1000)).toBe('next');
    expect(clickAction(900, 1000)).toBe('next');
  });
});

describe('applyAction', () => {
  it('stays inside the deck', () => {
    expect(applyAction(1, 'prev', 5)).toBe(1);
    expect(applyAction(5, 'next', 5)).toBe(5);
    expect(applyAction(2, 'next', 5)).toBe(3);
    expect(applyAction(3, 'first', 5)).toBe(1);
    expect(applyAction(3, 'last', 5)).toBe(5);
  });
});

describe('formatElapsed', () => {
  it('reads as minutes and seconds, with hours only when needed', () => {
    expect(formatElapsed(0)).toBe('0:00');
    expect(formatElapsed(5_400)).toBe('0:05');
    expect(formatElapsed(723_000)).toBe('12:03');
    expect(formatElapsed(3_723_000)).toBe('1:02:03');
  });

  it('never shows a negative time', () => {
    expect(formatElapsed(-50)).toBe('0:00');
  });
});
