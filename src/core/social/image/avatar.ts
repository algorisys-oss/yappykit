/**
 * A profile picture: a square made to survive the circle every platform cuts.
 *
 * Two framings. 'fill' is Circle Crop's own view (core/image/geometry/circle):
 * a square of the photo, moved and zoomed, so the face can fill the circle.
 * 'whole' keeps the entire photo, a logo or a full-body shot, and fills the
 * space around it with a colour or a blurred copy. The optional ring sits just
 * inside the inscribed circle, which is the part a platform keeps.
 */
import { circleSource, type CircleView } from '@core/image/geometry/circle';
import { backgroundOps, type Op, type Scene } from './layout';
import { slugify } from './sizes';

export interface AvatarDesign {
  side: number;
  iw: number;
  ih: number;
  framing: 'fill' | 'whole';
  view: CircleView;
  behind: 'blur' | 'color';
  color: string;
  /** Width as a share of the side. */
  ring: { width: number; color: string } | null;
  /** Clear the corners, for a site that shows the file as it is. */
  round: boolean;
}

export function avatarScene(d: AvatarDesign): Scene {
  const s = d.side;
  const ops: Op[] =
    d.framing === 'fill'
      ? [
          // Behind the photo, so a PNG with clear parts still gets the colour.
          { op: 'fill', color: d.color },
          { op: 'image', image: 0, src: circleSource(d.iw, d.ih, d.view), dest: { x: 0, y: 0, w: s, h: s } },
        ]
      : backgroundOps(
          { kind: 'photo', image: 0, iw: d.iw, ih: d.ih, fit: 'contain', focus: { x: 0.5, y: 0.5 }, behind: d.behind, color: d.color },
          s,
          s,
        );
  if (d.ring && d.ring.width > 0) {
    const w = Math.round(s * d.ring.width);
    ops.push({ op: 'ring', cx: s / 2, cy: s / 2, r: s / 2 - w / 2, width: w, color: d.ring.color });
  }
  return { width: s, height: s, circle: d.round, ops, truncated: false };
}

export function avatarName(sourceName: string, side: number): string {
  const stem = slugify(sourceName.replace(/\.[^.]+$/, ''));
  return `${stem ? `${stem}-profile` : 'profile-picture'}-${side}.png`;
}
