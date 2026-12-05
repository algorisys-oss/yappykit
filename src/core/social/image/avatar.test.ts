import { describe, expect, it } from 'vitest';
import { avatarName, avatarScene, type AvatarDesign } from './avatar';
import { circleSource } from '@core/image/geometry/circle';

const base = (over: Partial<AvatarDesign> = {}): AvatarDesign => ({
  side: 800,
  iw: 1200,
  ih: 900,
  framing: 'fill',
  view: { cx: 0.5, cy: 0.5, zoom: 1 },
  behind: 'color',
  color: '#336699',
  ring: null,
  round: false,
  ...over,
});

describe('avatarScene', () => {
  it('fills the square with the circle crop\'s square of the photo', () => {
    const s = avatarScene(base({ view: { cx: 0.3, cy: 0.4, zoom: 2 } }));
    const src = circleSource(1200, 900, { cx: 0.3, cy: 0.4, zoom: 2 });
    expect(s.ops).toContainEqual({ op: 'image', image: 0, src, dest: { x: 0, y: 0, w: 800, h: 800 } });
    expect(s.width).toBe(800);
    expect(s.height).toBe(800);
  });

  it('puts a whole photo on a blurred copy of itself', () => {
    const s = avatarScene(base({ framing: 'whole', behind: 'blur' }));
    expect(s.ops[0]).toMatchObject({ op: 'image', blur: true });
    expect(s.ops[1]).toEqual({ op: 'image', image: 0, dest: { x: 0, y: 100, w: 800, h: 600 } });
  });

  it('puts a whole photo on a colour', () => {
    const s = avatarScene(base({ framing: 'whole' }));
    expect(s.ops[0]).toEqual({ op: 'fill', color: '#336699' });
  });

  it('draws the ring just inside the circle a platform cuts', () => {
    const s = avatarScene(base({ ring: { width: 0.05, color: '#ffffff' } }));
    expect(s.ops.at(-1)).toEqual({ op: 'ring', cx: 400, cy: 400, r: 380, width: 40, color: '#ffffff' });
  });

  it('clears the corners only when asked', () => {
    expect(avatarScene(base()).circle).toBe(false);
    expect(avatarScene(base({ round: true })).circle).toBe(true);
  });

  it('names the download', () => {
    expect(avatarName('me.jpg', 800)).toBe('me-profile-800.png');
    expect(avatarName('', 400)).toBe('profile-picture-400.png');
  });
});
