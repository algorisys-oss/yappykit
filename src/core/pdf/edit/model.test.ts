import { describe, it, expect } from 'vitest';
import {
  history,
  change,
  undo,
  redo,
  lineFromDrag,
  lineEnds,
  inkFromStrokes,
  simplify,
  placeImage,
  defaultItem,
  arrowHead,
  type LineItem,
} from './model';

describe('history', () => {
  it('undoes and redoes whole changes', () => {
    let h = history<number[]>([]);
    h = change(h, [1]);
    h = change(h, [1, 2]);
    h = undo(h);
    expect(h.present).toEqual([1]);
    h = undo(h);
    expect(h.present).toEqual([]);
    expect(undo(h)).toBe(h);
    h = redo(h);
    expect(h.present).toEqual([1]);
  });

  it('forgets the redo trail once something new is done', () => {
    let h = change(change(history(0), 1), 2);
    h = change(undo(h), 5);
    expect(h.future).toEqual([]);
    expect(redo(h)).toBe(h);
  });

  it('records a drag as one step however many moves it took', () => {
    let h = history('a');
    h = change(h, 'b', true);
    h = change(h, 'c', true);
    expect(h.present).toBe('c');
    expect(h.past).toEqual([]);
    h = change(h, 'd');
    expect(h.past).toEqual(['a']);
    expect(undo(h).present).toBe('a');
  });

  it('keeps a bounded number of steps', () => {
    let h = history(0);
    for (let i = 1; i <= 250; i++) h = change(h, i);
    expect(h.past).toHaveLength(100);
    expect(h.past[0]).toBe(150);
  });
});

describe('lines', () => {
  it('remember which way they were drawn, so an arrow points where it was dragged', () => {
    const up = lineFromDrag({ x: 0.2, y: 0.8 }, { x: 0.6, y: 0.4 });
    expect(up.from).toBe('bl');
    expect(up.rect.x).toBeCloseTo(0.2);
    expect(up.rect.w).toBeCloseTo(0.4);
    const item = { kind: 'arrow', id: 1, page: 0, color: 'red', ...up } as LineItem;
    const ends = lineEnds(item);
    expect(ends.start.x).toBeCloseTo(0.2);
    expect(ends.start.y).toBeCloseTo(0.8);
    expect(ends.end.x).toBeCloseTo(0.6);
    expect(ends.end.y).toBeCloseTo(0.4);
  });

  it('draw an arrow head as two short strokes back from the tip', () => {
    // A tip at (10, 0) reached from the left: the barbs fall back and to either side.
    const [a, b] = arrowHead({ x: 0, y: 0 }, { x: 10, y: 0 }, 4);
    expect(a.x).toBeLessThan(10);
    expect(b.x).toBeLessThan(10);
    expect(a.y).toBeCloseTo(-b.y);
    expect(Math.hypot(a.x - 10, a.y)).toBeCloseTo(4);
  });
});

describe('ink', () => {
  it('drops points too close to the last one kept', () => {
    const pts = [{ x: 0, y: 0 }, { x: 0.001, y: 0 }, { x: 0.01, y: 0 }, { x: 0.0105, y: 0 }];
    expect(simplify(pts, 0.002)).toEqual([{ x: 0, y: 0 }, { x: 0.01, y: 0 }, { x: 0.0105, y: 0 }]);
  });

  it('turns strokes on the page into a box and strokes inside it', () => {
    const out = inkFromStrokes([[{ x: 0.2, y: 0.2 }, { x: 0.4, y: 0.3 }], [{ x: 0.3, y: 0.6 }]]);
    expect(out.rect.x).toBeCloseTo(0.2);
    expect(out.rect.y).toBeCloseTo(0.2);
    expect(out.rect.w).toBeCloseTo(0.2);
    expect(out.rect.h).toBeCloseTo(0.4);
    expect(out.strokes[0]![1]!.x).toBeCloseTo(1);
    expect(out.strokes[0]![1]!.y).toBeCloseTo(0.25);
    expect(out.strokes[1]![0]!.y).toBeCloseTo(1);
  });

  it('gives a straight stroke a box with some depth, so it can still be picked up', () => {
    const out = inkFromStrokes([[{ x: 0.2, y: 0.5 }, { x: 0.6, y: 0.5 }]]);
    expect(out.rect.h).toBeGreaterThan(0);
    expect(out.strokes[0]![0]!.y).toBeCloseTo(0.5);
  });
});

describe('placeImage', () => {
  it('keeps the picture’s shape on a page of another shape', () => {
    // A 400 x 100 px signature, a third of an A4 page wide.
    const r = placeImage(0.25, 1 / 3, 595.28, 841.89);
    expect(r.w).toBeCloseTo(1 / 3);
    // Seen in points: 198.4 wide, so 49.6 tall, which is 0.0589 of 841.89.
    expect(r.h * 841.89).toBeCloseTo((595.28 / 3) * 0.25);
    expect(r.x).toBeCloseTo(1 / 3);
  });
});

describe('defaultItem', () => {
  it('places each new item a little lower than the last, so they do not stack', () => {
    const a = defaultItem('rect', 1, 0, 0);
    const b = defaultItem('rect', 2, 0, 1);
    expect(b.rect.y).toBeGreaterThan(a.rect.y);
    expect(defaultItem('text', 3, 2, 0)).toMatchObject({ kind: 'text', page: 2, size: 12 });
  });
});
