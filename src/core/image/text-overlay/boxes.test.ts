import { describe, expect, it } from 'vitest';
import { clampCentre, contrastOf, hitTest, newBox, placeBox, textScene, type TextBox } from './boxes';

// Every character is half the font size wide, whatever the font.
const measure = (t: string, size: number) => t.length * size * 0.5;
const box = (o: Partial<TextBox>): TextBox => ({ ...newBox(), ...o });

describe('placeBox', () => {
  it('sizes text as a share of the picture height and centres it on its point', () => {
    const p = placeBox(box({ text: 'Hello', size: 10, x: 0.5, y: 0.5, effect: 'none' }), 400, 200, measure);
    expect(p.size).toBe(20);
    expect(p.lines).toEqual(['Hello']);
    expect(p.bounds).toEqual({ x: 175, y: 88, w: 50, h: 24 });
    expect(p.ops[0]).toMatchObject({ op: 'text', text: 'Hello', x: 200, align: 'center', size: 20 });
  });

  it('wraps at nine tenths of the picture width and keeps lines the visitor broke', () => {
    const p = placeBox(box({ text: 'one two three four\nfive', size: 10, effect: 'none' }), 100, 200, measure);
    // 90 px wide at 10 px per letter: "one two" (7) fits, "one two three" (13) does not.
    expect(p.lines).toEqual(['one two', 'three', 'four', 'five']);
  });

  it('keeps the whole box inside the picture when dragged past an edge', () => {
    const p = placeBox(box({ text: 'Hello', size: 10, x: 1, y: 0 }), 400, 200, measure);
    expect(p.bounds.x + p.bounds.w).toBe(400);
    expect(p.bounds.y).toBe(0);
  });

  it('draws left- and right-aligned lines from the box edges', () => {
    const l = placeBox(box({ text: 'ab\nabcd', size: 10, align: 'left', effect: 'none' }), 400, 200, measure);
    expect(l.ops.map((o) => (o.op === 'text' ? o.x : NaN))).toEqual([180, 180]);
    const r = placeBox(box({ text: 'ab\nabcd', size: 10, align: 'right', effect: 'none' }), 400, 200, measure);
    expect(r.ops.map((o) => (o.op === 'text' ? o.x : NaN))).toEqual([220, 220]);
  });

  it('outlines in the colour that contrasts with the text', () => {
    const p = placeBox(box({ text: 'Hi', colour: '#ffff00', effect: 'outline' }), 400, 200, measure);
    expect(p.ops[0]).toMatchObject({ outline: { colour: '#000000' } });
    const s = placeBox(box({ text: 'Hi', colour: '#101010', effect: 'shadow' }), 400, 200, measure);
    expect(s.ops[0]).toMatchObject({ shadow: expect.objectContaining({ colour: 'rgba(255, 255, 255, 0.7)' }) });
  });

  it('draws nothing for an empty box', () => expect(placeBox(box({ text: '   ' }), 400, 200, measure).ops).toEqual([]));
});

describe('contrastOf', () => {
  it('picks black for light colours and white for dark ones', () => {
    expect(contrastOf('#ffffff')).toBe('#000000');
    expect(contrastOf('#fc0')).toBe('#000000');
    expect(contrastOf('#1d4ed8')).toBe('#ffffff');
    expect(contrastOf('red')).toBe('#000000');
  });
});

describe('hitTest and clampCentre', () => {
  it('finds the topmost box under the point', () => {
    const boxes = [{ x: 0, y: 0, w: 50, h: 50 }, { x: 25, y: 25, w: 50, h: 50 }];
    expect(hitTest(boxes, 30, 30)).toBe(1);
    expect(hitTest(boxes, 10, 10)).toBe(0);
    expect(hitTest(boxes, 90, 90)).toBe(-1);
  });
  it('turns a dragged centre into fractions that keep the box inside', () => {
    expect(clampCentre(390, 100, 40, 20, 400, 200)).toEqual({ x: 0.95, y: 0.5 });
  });
});

describe('textScene', () => {
  it('draws the picture at its own size, then every box in order', () => {
    const s = textScene({ width: 400, height: 200 }, [box({ text: 'A' }), box({ text: 'B' })], measure);
    expect([s.width, s.height]).toEqual([400, 200]);
    expect(s.ops[0]).toEqual({ op: 'image', image: 0, x: 0, y: 0, w: 400, h: 200 });
    expect(s.ops.slice(1).map((o) => (o.op === 'text' ? o.text : ''))).toEqual(['A', 'B']);
  });
});
