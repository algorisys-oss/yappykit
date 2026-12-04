/**
 * Turning exifr's raw tag object into something a person can read: grouped,
 * in units (1/250 s, f/2.8, 35 mm), with the fields that identify a place,
 * a device or a person marked.
 *
 * ./read.ts is the short summary the metadata remover shows before it strips;
 * a viewer is asked "what exactly is in this photo?", so every readable tag is
 * shown here, the leftovers under Other.
 *
 * Pure: the page hands in what exifr parsed (see readExif) and renders this.
 */

export interface ExifRow {
  label: string;
  value: string;
  /** Identifies a place, a device or a person. */
  sensitive?: boolean;
}

export interface ExifSection {
  title: string;
  rows: ExifRow[];
}

export interface ExifGps {
  lat: number;
  lon: number;
  /** "48.85823, 2.29450": five decimals is about a metre, which is what a phone records. */
  decimal: string;
  dms: string;
  altitude?: string;
}

export interface ExifView {
  sections: ExifSection[];
  gps: ExifGps | null;
  empty: boolean;
  tagCount: number;
}

type Tags = Record<string, unknown>;

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * EXIF dates carry no time zone, and exifr turns them into Dates read as local
 * time. Reading them back with the local getters gives the wall-clock time the
 * camera wrote, in any zone the visitor is in.
 */
function formatDate(d: unknown): string | undefined {
  if (d instanceof Date && !Number.isNaN(d.getTime())) {
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }
  return typeof d === 'string' && d ? d : undefined;
}

export function toDms(deg: number, isLat: boolean): string {
  const hemi = isLat ? (deg < 0 ? 'S' : 'N') : deg < 0 ? 'W' : 'E';
  const a = Math.abs(deg);
  let d = Math.floor(a);
  let m = Math.floor((a - d) * 60);
  let s = Math.round(((a - d) * 60 - m) * 600) / 10;
  if (s >= 60) {
    s = 0;
    m += 1;
  }
  if (m >= 60) {
    m = 0;
    d += 1;
  }
  return `${d}°${m}'${s.toFixed(1)}"${hemi}`;
}

export function formatExposure(t: number): string {
  if (t >= 1) return `${Number(t.toFixed(1))} s`;
  return `1/${Math.round(1 / t)} s`;
}

const num = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) ? v : undefined);
const firstByte = (v: unknown): number | undefined => (v instanceof Uint8Array ? v[0] : num(v));
const str = (v: unknown): string | undefined => {
  if (v == null) return undefined;
  if (v instanceof Date) return formatDate(v);
  if (typeof v === 'string') return v.trim() || undefined;
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  return undefined;
};

function readGps(t: Tags): ExifGps | null {
  const lat = num(t.latitude);
  const lon = num(t.longitude);
  if (lat === undefined || lon === undefined) return null;
  const gps: ExifGps = {
    lat,
    lon,
    decimal: `${lat.toFixed(5)}, ${lon.toFixed(5)}`,
    dms: `${toDms(lat, true)} ${toDms(lon, false)}`,
  };
  const alt = num(t.GPSAltitude);
  if (alt !== undefined) {
    gps.altitude = `${Number(alt.toFixed(1))} m ${firstByte(t.GPSAltitudeRef) === 1 ? 'below' : 'above'} sea level`;
  }
  return gps;
}

/** Keys the named sections own, so Other does not repeat them. */
const OWNED = new Set([
  'latitude', 'longitude', 'Make', 'Model', 'LensMake', 'LensModel', 'BodySerialNumber', 'SerialNumber',
  'LensSerialNumber', 'ExposureTime', 'FNumber', 'ISO', 'FocalLength', 'FocalLengthIn35mmFormat', 'Flash',
  'ExposureProgram', 'ExposureCompensation', 'MeteringMode', 'WhiteBalance', 'DateTimeOriginal', 'CreateDate',
  'ModifyDate', 'OffsetTimeOriginal', 'ExifImageWidth', 'ExifImageHeight', 'ImageWidth', 'ImageHeight',
  'Orientation', 'Software', 'HostComputer', 'Artist', 'Creator', 'Copyright', 'Rights', 'OwnerName',
  'CameraOwnerName', 'ImageDescription', 'UserComment',
]);

/** "ColorSpace" to "Color space". */
function humanize(key: string): string {
  const words = key.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2');
  return words.charAt(0) + words.slice(1).toLowerCase();
}

export function viewExif(data: Tags | undefined): ExifView {
  if (!data) return { sections: [], gps: null, empty: true, tagCount: 0 };
  const t = data;
  const gps = readGps(t);
  const sections: ExifSection[] = [];
  const section = (title: string, list: [string, string | undefined, boolean?][]) => {
    const rows = list.filter((r): r is [string, string, boolean?] => !!r[1]).map(([label, value, sensitive]) => ({ label, value, ...(sensitive ? { sensitive } : {}) }));
    if (rows.length) sections.push({ title, rows });
  };

  if (gps) {
    const gpsTime = str(t.GPSDateStamp) && Array.isArray(t.GPSTimeStamp)
      ? `${str(t.GPSDateStamp)} ${(t.GPSTimeStamp as number[]).map((n) => pad(Math.floor(n))).join(':')} UTC`
      : undefined;
    section('Location', [
      ['Coordinates', gps.decimal, true],
      ['Degrees, minutes, seconds', gps.dms, true],
      ['Altitude', gps.altitude, true],
      ['Facing', num(t.GPSImgDirection) !== undefined ? `${Math.round(num(t.GPSImgDirection)!)}°` : undefined, true],
      ['GPS time', gpsTime, true],
    ]);
  }

  section('Camera', [
    ['Make', str(t.Make), true],
    ['Model', str(t.Model), true],
    ['Lens', str(t.LensModel)],
    ['Lens make', str(t.LensMake)],
    ['Serial number', str(t.BodySerialNumber ?? t.SerialNumber), true],
    ['Lens serial number', str(t.LensSerialNumber), true],
  ]);

  const ev = num(t.ExposureCompensation);
  section('Exposure', [
    ['Shutter speed', num(t.ExposureTime) !== undefined ? formatExposure(num(t.ExposureTime)!) : undefined],
    ['Aperture', num(t.FNumber) !== undefined ? `f/${Number(num(t.FNumber)!.toFixed(1))}` : undefined],
    ['ISO', str(t.ISO)],
    ['Focal length', num(t.FocalLength) !== undefined ? `${Number(num(t.FocalLength)!.toFixed(1))} mm` : undefined],
    ['35 mm equivalent', num(t.FocalLengthIn35mmFormat) !== undefined ? `${num(t.FocalLengthIn35mmFormat)} mm` : undefined],
    ['Exposure compensation', ev !== undefined ? `${ev > 0 ? '+' : ''}${Number(ev.toFixed(2))} EV` : undefined],
    ['Program', str(t.ExposureProgram)],
    ['Metering', str(t.MeteringMode)],
    ['White balance', str(t.WhiteBalance)],
    ['Flash', str(t.Flash)],
  ]);

  section('Dates', [
    ['Taken', formatDate(t.DateTimeOriginal)],
    ['Digitised', formatDate(t.CreateDate) !== formatDate(t.DateTimeOriginal) ? formatDate(t.CreateDate) : undefined],
    ['Modified', formatDate(t.ModifyDate)],
    ['Time zone offset', str(t.OffsetTimeOriginal)],
  ]);

  const w = num(t.ExifImageWidth) ?? num(t.ImageWidth);
  const h = num(t.ExifImageHeight) ?? num(t.ImageHeight);
  section('Image', [
    ['Dimensions', w && h ? `${w} × ${h} px` : undefined],
    ['Orientation', str(t.Orientation)],
  ]);

  section('Software and people', [
    ['Software', str(t.Software), true],
    ['Computer', str(t.HostComputer), true],
    ['Artist', str(t.Artist ?? t.Creator), true],
    ['Owner', str(t.CameraOwnerName ?? t.OwnerName), true],
    ['Copyright', str(t.Copyright ?? t.Rights)],
    ['Description', str(t.ImageDescription)],
    ['Comment', str(t.UserComment)],
  ]);

  const other: [string, string | undefined][] = [];
  for (const [key, value] of Object.entries(t)) {
    if (OWNED.has(key) || key.startsWith('GPS')) continue;
    other.push([humanize(key), str(value)]);
  }
  section('Other', other.sort((a, b) => a[0].localeCompare(b[0])));

  const tagCount = Object.keys(t).length;
  return { sections, gps, empty: sections.length === 0, tagCount };
}

/**
 * Parse a photo's metadata with exifr, loaded only when a file is chosen. Runs
 * in the worker beside this file, or on the page where workers are missing.
 */
export async function readExif(file: Blob): Promise<Tags | undefined> {
  const exifr = await import('exifr');
  // Handed the bytes rather than the Blob: exifr's Blob reader differs between
  // builds, and a photo's few megabytes are nothing to a worker.
  const bytes = new Uint8Array(await file.arrayBuffer());
  const data: Tags | undefined = await exifr
    .parse(bytes, { tiff: true, exif: true, gps: true, xmp: true, iptc: true, ifd1: false, mergeOutput: true })
    .catch(() => undefined);
  return data ?? undefined;
}
