import { describe, it, expect } from 'vitest';
import { MAX_COUNT_CHARS, capMessage } from './count-cap';

describe('capMessage', () => {
  it('caps at half a million characters', () => {
    expect(MAX_COUNT_CHARS).toBe(500_000);
  });

  it('says nothing up to the cap', () => {
    expect(capMessage(0)).toBeNull();
    expect(capMessage(MAX_COUNT_CHARS)).toBeNull();
  });

  it('names the size and the way out past the cap', () => {
    const m = capMessage(1_250_000);
    expect(m).toContain('1,250,000 characters');
    expect(m).toContain('500,000');
    expect(capMessage(MAX_COUNT_CHARS + 1)).toContain('500,001 characters');
  });
});
