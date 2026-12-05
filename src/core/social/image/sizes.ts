/**
 * The pixel sizes the social image tools make, and the parts of each picture
 * a platform hides or crops.
 *
 * Only figures the platforms publish, or that follow from them by arithmetic,
 * are given as exact. Where a platform's own interface covers part of the
 * picture at a place that moves with the screen (a profile photo over a
 * header, the clock on a thumbnail), the zone is marked `approximate` and the
 * page says so. Platforms change these without notice; checked December 2026.
 */

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * 'keep' is where text must sit to be seen everywhere; 'crop' is what a
 * smaller view keeps; 'covered' is where the platform draws over the picture.
 */
export interface Zone extends Box {
  kind: 'keep' | 'crop' | 'covered';
  shape: 'rect' | 'circle';
  label: string;
  approximate?: boolean;
}

export interface Format {
  id: string;
  platform: string;
  label: string;
  width: number;
  height: number;
  /** The largest file the platform accepts, where it states one. */
  maxBytes?: number;
  zones: Zone[];
}

const MB = 1024 * 1024;

export const FORMATS: readonly Format[] = [
  {
    id: 'og',
    platform: 'Open Graph',
    label: 'Link preview',
    width: 1200,
    height: 630,
    zones: [{ kind: 'crop', shape: 'rect', x: 285, y: 0, w: 630, h: 630, label: 'What is left if an app crops the preview to a square' }],
  },
  {
    id: 'instagram-square',
    platform: 'Instagram',
    label: 'Square post',
    width: 1080,
    height: 1080,
    zones: [{ kind: 'crop', shape: 'rect', x: 135, y: 0, w: 810, h: 1080, label: 'What the 3:4 profile grid shows' }],
  },
  {
    id: 'instagram-portrait',
    platform: 'Instagram',
    label: 'Portrait post',
    width: 1080,
    height: 1350,
    zones: [{ kind: 'crop', shape: 'rect', x: 34, y: 0, w: 1012, h: 1350, label: 'What the 3:4 profile grid shows' }],
  },
  {
    id: 'instagram-story',
    platform: 'Instagram',
    label: 'Story or Reel cover',
    width: 1080,
    height: 1920,
    zones: [{ kind: 'keep', shape: 'rect', x: 0, y: 250, w: 1080, h: 1420, label: 'Keep text here: the top and bottom 250 px sit under the app\'s own buttons' }],
  },
  {
    id: 'linkedin-banner',
    platform: 'LinkedIn',
    label: 'Profile banner',
    width: 1584,
    height: 396,
    maxBytes: 8 * MB,
    zones: [{ kind: 'covered', shape: 'rect', x: 0, y: 198, w: 554, h: 198, label: 'Your profile photo sits roughly here; the spot moves with the screen', approximate: true }],
  },
  {
    id: 'linkedin-post',
    platform: 'LinkedIn',
    label: 'Post or link image',
    width: 1200,
    height: 627,
    zones: [],
  },
  {
    id: 'x-header',
    platform: 'X',
    label: 'Profile header',
    width: 1500,
    height: 500,
    zones: [{ kind: 'covered', shape: 'circle', x: 40, y: 260, w: 240, h: 240, label: 'Your profile photo covers roughly this corner', approximate: true }],
  },
  {
    id: 'x-post',
    platform: 'X',
    label: 'Post image',
    width: 1600,
    height: 900,
    maxBytes: 5 * MB,
    zones: [],
  },
  {
    id: 'youtube-banner',
    platform: 'YouTube',
    label: 'Channel banner',
    width: 2560,
    height: 1440,
    maxBytes: 6 * MB,
    zones: [
      { kind: 'crop', shape: 'rect', x: 0, y: 508, w: 2560, h: 423, label: 'What a computer screen shows' },
      { kind: 'keep', shape: 'rect', x: 507, y: 508, w: 1546, h: 423, label: 'Shows on every device: keep text and logos here' },
    ],
  },
  {
    id: 'youtube-thumbnail',
    platform: 'YouTube',
    label: 'Video thumbnail',
    width: 1280,
    height: 720,
    maxBytes: 2 * MB,
    zones: [{ kind: 'covered', shape: 'rect', x: 1080, y: 630, w: 180, h: 70, label: 'The video length is shown over this corner', approximate: true }],
  },
];

export function formatById(id: string): Format {
  const f = FORMATS.find((x) => x.id === id);
  if (!f) throw new Error(`Unknown format ${id}`);
  return f;
}

/** Where text belongs: the 'keep' zone when the format has one, else the whole picture. */
export function keepInside(f: Format): Box {
  const z = f.zones.find((x) => x.kind === 'keep');
  return z ? { x: z.x, y: z.y, w: z.w, h: z.h } : { x: 0, y: 0, w: f.width, h: f.height };
}

/** A short file name from the title, so a folder of downloads says what each one is. */
export function slugify(text: string, max = 48): string {
  return text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, max)
    .replace(/-+$/, '');
}

export function imageName(title: string, f: { width: number; height: number }, ext: string): string {
  return `${slugify(title) || 'social-image'}-${f.width}x${f.height}.${ext}`;
}
