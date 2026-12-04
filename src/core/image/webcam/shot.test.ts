import { describe, it, expect } from 'vitest';
import { photoName, nextCamera, cameraProblem, COUNTDOWNS } from './shot';

describe('photoName', () => {
  it('names a photo by the local date and time it was taken', () => {
    expect(photoName(new Date(2026, 11, 5, 14, 3, 9), 'jpg')).toBe('photo-2026-12-05-140309.jpg');
    expect(photoName(new Date(2026, 0, 1, 0, 0, 0), 'png')).toBe('photo-2026-01-01-000000.png');
  });
});

describe('nextCamera', () => {
  it('moves to the next camera and wraps round to the first', () => {
    expect(nextCamera(['a', 'b', 'c'], 'a')).toBe('b');
    expect(nextCamera(['a', 'b', 'c'], 'c')).toBe('a');
  });

  it('starts at the second camera when the current one is unknown, since the first is usually the one in use', () => {
    expect(nextCamera(['a', 'b'], null)).toBe('b');
    expect(nextCamera(['a', 'b'], 'gone')).toBe('b');
  });

  it('is null when there is nothing to switch to', () => {
    expect(nextCamera(['a'], 'a')).toBeNull();
    expect(nextCamera([], null)).toBeNull();
  });
});

describe('cameraProblem', () => {
  it('names the cause for each way the camera can fail', () => {
    expect(cameraProblem('insecure')).toMatch(/secure \(https\)/);
    expect(cameraProblem('denied')).toMatch(/refused/);
    expect(cameraProblem('notFound')).toMatch(/No camera was found/);
    expect(cameraProblem('inUse')).toMatch(/another app/);
    expect(cameraProblem('unsupported')).toMatch(/does not offer a camera/);
  });

  it('has a message for every fault, never an empty one', () => {
    for (const f of ['denied', 'notFound', 'inUse', 'insecure', 'unsupported', 'overconstrained', 'unknown'] as const) {
      expect(cameraProblem(f).length).toBeGreaterThan(20);
    }
  });
});

describe('COUNTDOWNS', () => {
  it('offers no delay and 3, 5 and 10 seconds', () => {
    expect(COUNTDOWNS).toEqual([0, 3, 5, 10]);
  });
});
