import { describe, it, expect } from 'vitest';
import { goalStatus } from './goal';

describe('goalStatus', () => {
  it('has nothing to say without a goal', () => {
    expect(goalStatus(120, {})).toEqual({ state: 'none' });
  });

  it('counts what is still needed below a minimum', () => {
    expect(goalStatus(180, { min: 250, max: 300 })).toEqual({ state: 'under', short: 70 });
  });

  it('counts the room left inside a range, or none when there is no ceiling', () => {
    expect(goalStatus(260, { min: 250, max: 300 })).toEqual({ state: 'within', spare: 40 });
    expect(goalStatus(300, { max: 300 })).toEqual({ state: 'within', spare: 0 });
    expect(goalStatus(1200, { min: 1000 })).toEqual({ state: 'within', spare: null });
  });

  it('counts how far past a maximum', () => {
    expect(goalStatus(310, { max: 300 })).toEqual({ state: 'over', over: 10 });
  });

  it('reads a minimum above the maximum as the range between them', () => {
    expect(goalStatus(260, { min: 300, max: 250 })).toEqual({ state: 'within', spare: 40 });
    expect(goalStatus(310, { min: 300, max: 250 })).toEqual({ state: 'over', over: 10 });
  });
});
