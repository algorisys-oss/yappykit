import type { Size } from '../geometry/plan';
import type { Op, Radii, Scene, Shadow } from './draw';

/**
 * Window and device frames around a screenshot, as Scenes (./draw).
 *
 * Every frame here is drawn from rectangles, dots and strokes: generic
 * shapes anyone recognises, copied from no product's artwork and carrying no
 * logo. The screenshot itself is always drawn at its own pixel size on whole
 * pixels, so text in it stays as sharp as it was captured. Only the frame
 * changes size around it.
 *
 * Window frames have a fixed size in screen points, so `density` says what
 * screen the capture came from: a Retina capture of a 1280-point-wide window
 * is 2560 pixels wide and needs a title bar twice as tall to look right.
 * Device frames are sized from the screenshot itself, because a phone's bezel
 * is a share of its screen whatever the pixel count.
 */

export type FrameKind = 'browser' | 'macos' | 'windows' | 'laptop' | 'phone';
export type Chrome = 'light' | 'dark';
export type Cutout = 'none' | 'notch' | 'island';

export interface MockupOptions {
  kind: FrameKind;
  chrome: Chrome;
  /** 1 for a standard screen, 2 for a high-density one. Window frames only. */
  density: 1 | 2;
  /** The address (browser) or title (windows); unused by devices. */
  text: string;
  shadow: boolean;
  /** Any CSS colour, or null for a transparent ground. */
  background: string | null;
  /** Phone only. */
  cutout: Cutout;
}

export const DEFAULTS: MockupOptions = {
  kind: 'browser',
  chrome: 'light',
  density: 1,
  text: '',
  shadow: false,
  background: null,
  cutout: 'island',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

// These are colours of the exported picture, which the visitor picks as light or dark; not page chrome.
const WINDOW = {
  light: { bar: '#ebebee', line: '#d0d0d6', field: '#ffffff', text: '#1f1f24', glyph: '#55555e' },
  dark: { bar: '#2a2a2f', line: '#141417', field: '#3b3b42', text: '#ececf0', glyph: '#b9b9c2' },
} as const;
const DEVICE = {
  light: { body: '#d6d7db', groove: '#b4b6bc' },
  dark: { body: '#3a3b3f', groove: '#26272a' },
} as const;
const BEZEL = '#0b0b0d';
const LIGHTS = ['#ff5f57', '#febc2e', '#28c840'];

interface Framed {
  width: number;
  height: number;
  ops: Op[];
  /** The ops that cast the shadow: the frame's outer shapes. */
  outer: number[];
}

function browser(w: number, h: number, u: number, o: MockupOptions): Framed {
  const c = WINDOW[o.chrome];
  const bar = 44 * u;
  const r = 10 * u;
  const cy = bar / 2;
  const ops: Op[] = [
    { op: 'rect', x: 0, y: 0, w, h: h + bar, r, fill: c.bar },
    { op: 'rect', x: 0, y: bar - u, w, h: u, fill: c.line },
  ];
  // Back and forward chevrons, then the address field, each only when it fits.
  if (w >= 56 * u) {
    for (const [x, d] of [[20 * u, -1], [40 * u, 1]] as const)
      ops.push({ op: 'path', points: [[x - d * 3 * u, cy - 5 * u], [x + d * 2 * u, cy], [x - d * 3 * u, cy + 5 * u]], stroke: c.glyph, line: 1.5 * u });
  }
  const x0 = 60 * u;
  const x1 = w - 12 * u;
  if (x1 - x0 >= 60 * u) {
    ops.push({ op: 'rect', x: x0, y: cy - 14 * u, w: x1 - x0, h: 28 * u, r: 14 * u, fill: c.field });
    if (o.text.trim())
      ops.push({ op: 'text', text: o.text.trim(), x: x0 + 14 * u, y: cy - 7.5 * u, size: 13 * u, font: FONT, colour: c.text, maxWidth: x1 - x0 - 28 * u });
  }
  ops.push({ op: 'image', image: 0, x: 0, y: bar, w, h, r: [0, 0, r, r] });
  return { width: w, height: h + bar, ops, outer: [0] };
}

function macos(w: number, h: number, u: number, o: MockupOptions): Framed {
  const c = WINDOW[o.chrome];
  const bar = 32 * u;
  const r = 10 * u;
  const ops: Op[] = [
    { op: 'rect', x: 0, y: 0, w, h: h + bar, r, fill: c.bar },
    { op: 'rect', x: 0, y: bar - u, w, h: u, fill: c.line },
  ];
  if (w >= 76 * u) LIGHTS.forEach((fill, i) => ops.push({ op: 'circle', cx: (20 + 20 * i) * u, cy: bar / 2, r: 6 * u, fill }));
  const room = w - 2 * 80 * u;
  if (o.text.trim() && room >= 40 * u)
    ops.push({ op: 'text', text: o.text.trim(), x: w / 2, y: bar / 2 - 7.5 * u, size: 13 * u, weight: 600, font: FONT, colour: c.text, align: 'center', maxWidth: room });
  ops.push({ op: 'image', image: 0, x: 0, y: bar, w, h, r: [0, 0, r, r] });
  return { width: w, height: h + bar, ops, outer: [0] };
}

function windows(w: number, h: number, u: number, o: MockupOptions): Framed {
  const c = WINDOW[o.chrome];
  const bar = 32 * u;
  const r = 8 * u;
  const button = 46 * u;
  const g = 5 * u;
  const cy = bar / 2;
  const ops: Op[] = [{ op: 'rect', x: 0, y: 0, w, h: h + bar, r, fill: c.bar, stroke: c.line, line: u }];
  const glyph = (points: Array<[number, number]>, close = false): Op => ({ op: 'path', points, stroke: c.glyph, line: u, close });
  const fits = Math.min(3, Math.floor(w / button));
  // Right to left: close, maximise, minimise.
  for (let i = 0; i < fits; i++) {
    const cx = w - button * i - button / 2;
    if (i === 0) ops.push(glyph([[cx - g, cy - g], [cx + g, cy + g]]), glyph([[cx + g, cy - g], [cx - g, cy + g]]));
    else if (i === 1) ops.push(glyph([[cx - g, cy - g], [cx + g, cy - g], [cx + g, cy + g], [cx - g, cy + g]], true));
    else ops.push(glyph([[cx - g, cy], [cx + g, cy]]));
  }
  const room = w - 3 * button - 24 * u;
  if (o.text.trim() && room >= 40 * u)
    ops.push({ op: 'text', text: o.text.trim(), x: 12 * u, y: cy - 7 * u, size: 12 * u, font: FONT, colour: c.text, align: 'left', maxWidth: room });
  ops.push({ op: 'image', image: 0, x: 0, y: bar, w, h, r: [0, 0, r, r] });
  return { width: w, height: h + bar, ops, outer: [0] };
}

function laptop(w: number, h: number, o: MockupOptions): Framed {
  const c = DEVICE[o.chrome];
  const b = Math.max(6, Math.round(w * 0.025));
  const top = Math.round(b * 1.5);
  const lidW = w + 2 * b;
  const lidH = h + top + b;
  const baseW = Math.round(lidW * 1.14);
  const baseH = Math.max(6, Math.round(lidW * 0.03));
  const ox = Math.round((baseW - lidW) / 2);
  const r = Math.round(b * 1.2);
  const rim = Math.max(1, Math.round(b * 0.2));
  const groove = Math.round(lidW * 0.16);
  const gh = Math.max(1, Math.round(baseH * 0.35));
  return {
    width: baseW,
    height: lidH + baseH,
    ops: [
      { op: 'rect', x: ox, y: 0, w: lidW, h: lidH, r: [r, r, 0, 0], fill: c.body },
      { op: 'rect', x: 0, y: lidH, w: baseW, h: baseH, r: [0, 0, baseH, baseH], fill: c.body },
      { op: 'rect', x: ox + rim, y: rim, w: lidW - 2 * rim, h: lidH - rim, r: [r - rim, r - rim, 0, 0], fill: BEZEL },
      { op: 'rect', x: Math.round((baseW - groove) / 2), y: lidH, w: groove, h: gh, r: [0, 0, gh, gh], fill: c.groove },
      { op: 'circle', cx: ox + lidW / 2, cy: top / 2, r: Math.max(1, Math.round(b * 0.15)), fill: '#26262b' },
      { op: 'image', image: 0, x: ox + b, y: top, w, h },
    ],
    outer: [0, 1],
  };
}

function phone(w: number, h: number, o: MockupOptions): Framed {
  const c = DEVICE[o.chrome];
  const portrait = h >= w;
  const short = Math.min(w, h);
  const b = Math.max(6, Math.round(short * 0.04));
  const sr = Math.round(short * 0.09);
  const rim = Math.max(2, Math.round(b * 0.35));
  const btn = Math.max(2, Math.round(b * 0.45));
  const bodyW = w + 2 * b;
  const bodyH = h + 2 * b;
  const bodyR = sr + b;
  const bx = portrait ? btn : 0;
  const by = portrait ? 0 : btn;
  const sx = bx + b;
  const sy = by + b;
  const ops: Op[] = [];
  // Side buttons sit behind the body and show only where they stick out.
  // Portrait: volume on the left, power on the right. Landscape: the same, turned.
  const along = portrait ? bodyH : bodyW;
  for (const [side, at, len] of [[0, 0.2, 0.07], [0, 0.29, 0.07], [1, 0.24, 0.11]] as const) {
    const p = Math.round(along * at);
    const l = Math.round(along * len);
    if (portrait) ops.push({ op: 'rect', x: side ? bx + bodyW - b : 0, y: p, w: btn + b, h: l, r: btn / 2, fill: c.body });
    else ops.push({ op: 'rect', x: p, y: side ? by + bodyH - b : 0, w: l, h: btn + b, r: btn / 2, fill: c.body });
  }
  const outer = ops.length;
  ops.push(
    { op: 'rect', x: bx, y: by, w: bodyW, h: bodyH, r: bodyR, fill: c.body },
    { op: 'rect', x: bx + rim, y: by + rim, w: bodyW - 2 * rim, h: bodyH - 2 * rim, r: bodyR - rim, fill: BEZEL },
    { op: 'image', image: 0, x: sx, y: sy, w, h, r: sr },
  );
  if (o.cutout !== 'none') {
    const notch = o.cutout === 'notch';
    // Measured along the screen's short edge (length) and into the screen (depth).
    const length = notch ? Math.round(short * 0.36) : Math.round(short * 0.3);
    const depth = notch ? Math.round(Math.max(b * 1.2, short * 0.065)) : Math.round(short * 0.085);
    const inset = notch ? 0 : Math.round(short * 0.03);
    const round: Radii = notch ? (portrait ? [0, 0, depth / 2, depth / 2] : [0, depth / 2, depth / 2, 0]) : depth / 2;
    if (portrait) ops.push({ op: 'rect', x: sx + Math.round((w - length) / 2), y: sy + inset, w: length, h: depth, r: round, fill: BEZEL });
    else ops.push({ op: 'rect', x: sx + inset, y: sy + Math.round((h - length) / 2), w: depth, h: length, r: round, fill: BEZEL });
  }
  return { width: bodyW + (portrait ? 2 * btn : 0), height: bodyH + (portrait ? 0 : 2 * btn), ops, outer: [outer] };
}

function shift(op: Op, dx: number, dy: number): Op {
  if (op.op === 'circle') return { ...op, cx: op.cx + dx, cy: op.cy + dy };
  if (op.op === 'path') return { ...op, points: op.points.map(([x, y]) => [x + dx, y + dy] as const) };
  return { ...op, x: op.x + dx, y: op.y + dy };
}

export function mockupScene(shot: Size, o: MockupOptions): Scene {
  const { width: w, height: h } = shot;
  const u = o.density;
  const f =
    o.kind === 'browser' ? browser(w, h, u, o)
    : o.kind === 'macos' ? macos(w, h, u, o)
    : o.kind === 'windows' ? windows(w, h, u, o)
    : o.kind === 'laptop' ? laptop(w, h, o)
    : phone(w, h, o);
  if (!o.shadow && !o.background) return { width: f.width, height: f.height, ops: f.ops };
  // Room around the frame, as a share of it, so a shadow has somewhere to fall.
  const pad = Math.max(16, Math.round(Math.max(f.width, f.height) * 0.06));
  const width = f.width + 2 * pad;
  const height = f.height + 2 * pad;
  const shadow: Shadow | undefined = o.shadow ? { colour: 'rgba(0, 0, 0, 0.35)', blur: Math.round(pad * 0.6), y: Math.round(pad * 0.2) } : undefined;
  const ops = f.ops.map((op, i) => {
    const moved = shift(op, pad, pad);
    return shadow && moved.op === 'rect' && f.outer.includes(i) ? { ...moved, shadow } : moved;
  });
  if (o.background) ops.unshift({ op: 'rect', x: 0, y: 0, w: width, h: height, fill: o.background });
  return { width, height, ops };
}

const SUFFIX: Record<FrameKind, string> = {
  browser: 'browser-mockup',
  macos: 'mac-window',
  windows: 'windows-window',
  laptop: 'laptop-mockup',
  phone: 'phone-mockup',
};

/** Always PNG: the frame's rounded corners and a transparent ground need alpha. */
export function mockupName(name: string, kind: FrameKind): string {
  const dot = name.lastIndexOf('.');
  const stem = (dot > 0 ? name.slice(0, dot) : name) || 'screenshot';
  return `${stem}-${SUFFIX[kind]}.png`;
}
