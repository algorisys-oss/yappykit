/**
 * Where things go on a PDF page, as the reader sees it.
 *
 * A PDF page has two frames that are easy to confuse. User space is where the
 * content stream draws, with the MediaBox and CropBox in it. The VIEWER frame
 * is what appears on screen: only the CropBox's part of the page, turned
 * clockwise by the page's /Rotate. A scanner that saves a landscape page as an
 * upright page with /Rotate 90 is common, and a stamp placed in user space on
 * such a page lands sideways along the wrong edge.
 *
 * So every tool here thinks in the viewer frame (origin at the displayed
 * bottom-left, y up, in points) and converts at the last moment with toUser.
 * Every function is pure; geometry.test.ts pins the corners for each rotation.
 */

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface Point {
  x: number;
  y: number;
}

export type Rotation = 0 | 90 | 180 | 270;

/** A page as it is displayed: its visible user-space box and its clockwise turn. */
export interface PageFrame {
  box: Box;
  rotation: Rotation;
}

/** Space to add or take off each displayed side, in points. */
export interface Margins {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export type Position = 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';

/**
 * /Rotate may be negative or past 360. A value that is not a multiple of 90 is
 * invalid, and viewers ignore it, so this does too.
 */
export function normalizeRotation(deg: number): Rotation {
  if (deg % 90 !== 0) return 0;
  return ((((deg % 360) + 360) % 360) as Rotation);
}

/**
 * What a viewer shows: the CropBox clipped to the MediaBox. A CropBox that
 * misses the MediaBox entirely is broken, and viewers then show the MediaBox.
 */
export function visibleBox(media: Box, crop: Box): Box {
  const x0 = Math.max(media.x, crop.x);
  const y0 = Math.max(media.y, crop.y);
  const x1 = Math.min(media.x + media.width, crop.x + crop.width);
  const y1 = Math.min(media.y + media.height, crop.y + crop.height);
  if (x1 <= x0 || y1 <= y0) return { ...media };
  return { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
}

const turned = (r: Rotation) => r === 90 || r === 270;

export function viewerSize(f: PageFrame): Size {
  return turned(f.rotation)
    ? { width: f.box.height, height: f.box.width }
    : { width: f.box.width, height: f.box.height };
}

/** A point on the displayed page, in the page's own user space. */
export function toUser(f: PageFrame, vx: number, vy: number): Point {
  const { x, y, width: w, height: h } = f.box;
  switch (f.rotation) {
    case 0:
      return { x: x + vx, y: y + vy };
    case 90:
      return { x: x + w - vy, y: y + vx };
    case 180:
      return { x: x + w - vx, y: y + h - vy };
    case 270:
      return { x: x + vy, y: y + h - vx };
  }
}

/** A rectangle on the displayed page, as the user-space box it covers. */
export function rectToUser(f: PageFrame, r: Box): Box {
  const a = toUser(f, r.x, r.y);
  const b = toUser(f, r.x + r.width, r.y + r.height);
  return {
    x: Math.min(a.x, b.x),
    y: Math.min(a.y, b.y),
    width: Math.abs(b.x - a.x),
    height: Math.abs(b.y - a.y),
  };
}

/**
 * The baseline origin of a one-line label at a corner or edge centre, in the
 * viewer frame. `capHeight` is the height above the baseline, so a top label
 * sits `margin` below the edge rather than poking past it.
 */
export function anchorText(viewer: Size, position: Position, textWidth: number, capHeight: number, margin: number): Point {
  const [v, h] = position.split('-') as ['top' | 'bottom', 'left' | 'center' | 'right'];
  const x = h === 'left' ? margin : h === 'right' ? viewer.width - margin - textWidth : (viewer.width - textWidth) / 2;
  const y = v === 'bottom' ? margin : viewer.height - margin - capHeight;
  return { x, y };
}

/** The baseline origin that centres text turned `angle` degrees anticlockwise on the page. */
export function centredText(viewer: Size, textWidth: number, capHeight: number, angle: number): Point {
  const t = (angle * Math.PI) / 180;
  const dx = textWidth / 2;
  const dy = capHeight / 2;
  return {
    x: viewer.width / 2 - (dx * Math.cos(t) - dy * Math.sin(t)),
    y: viewer.height / 2 - (dx * Math.sin(t) + dy * Math.cos(t)),
  };
}

/**
 * pdf-lib's drawText origin and turn for text placed in the viewer frame.
 * The viewer turns the page clockwise by its rotation, so the text is turned
 * anticlockwise by the same amount to come out level.
 */
export function placeText(f: PageFrame, at: Point, angle = 0): Point & { rotate: number } {
  const p = toUser(f, at.x, at.y);
  return { ...p, rotate: (((angle + f.rotation) % 360) + 360) % 360 };
}

/**
 * pdf-lib's drawPage origin and turn for a whole embedded page, so that it
 * appears as it did in a viewer (upright), scaled, with the bottom-left of its
 * displayed box at `at`. pdf-lib turns anticlockwise about the origin, so the
 * page's clockwise /Rotate becomes 360 minus it, and the origin moves to the
 * corner the turn swings the box away from.
 */
export function placeForm(f: PageFrame, scale: number, at: Point): Point & { rotate: number } {
  const w = f.box.width * scale;
  const h = f.box.height * scale;
  switch (f.rotation) {
    case 0:
      return { x: at.x, y: at.y, rotate: 0 };
    case 90:
      return { x: at.x, y: at.y + w, rotate: 270 };
    case 180:
      return { x: at.x + w, y: at.y + h, rotate: 180 };
    case 270:
      return { x: at.x + h, y: at.y, rotate: 90 };
  }
}

/** The largest scale at which `content` fits `cell`, and where it sits centred. */
export function fitInto(content: Size, cell: Box): Box & { scale: number } {
  const scale = Math.min(cell.width / content.width, cell.height / content.height);
  const width = content.width * scale;
  const height = content.height * scale;
  return { scale, x: cell.x + (cell.width - width) / 2, y: cell.y + (cell.height - height) / 2, width, height };
}

/**
 * The font size at which a line of text, turned `angle` degrees, fits inside
 * `share` of the page, its height included. Sizing by length alone pushes the
 * corners of a tall diagonal mark off the page. `widthAt1` and `capAt1` are
 * the text's width and cap height at size 1.
 */
export function fitTurnedText(widthAt1: number, capAt1: number, angle: number, viewer: Size, share: number): number {
  const t = (angle * Math.PI) / 180;
  const c = Math.abs(Math.cos(t));
  const s = Math.abs(Math.sin(t));
  return share * Math.min(viewer.width / (widthAt1 * c + capAt1 * s), viewer.height / (widthAt1 * s + capAt1 * c));
}

/** The user-space box of the page grown by displayed margins. */
export function expandBox(f: PageFrame, m: Margins): Box {
  const v = viewerSize(f);
  return rectToUser(f, { x: -m.left, y: -m.bottom, width: v.width + m.left + m.right, height: v.height + m.top + m.bottom });
}

/**
 * The user-space box left after taking displayed margins off, or null when a
 * margin is negative or nothing would be left to show.
 */
export function insetBox(f: PageFrame, m: Margins): Box | null {
  if (m.top < 0 || m.right < 0 || m.bottom < 0 || m.left < 0) return null;
  const v = viewerSize(f);
  const width = v.width - m.left - m.right;
  const height = v.height - m.top - m.bottom;
  if (width < 1 || height < 1) return null;
  return rectToUser(f, { x: m.left, y: m.bottom, width, height });
}
