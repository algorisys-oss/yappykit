/**
 * Metadata reader. Wraps exifr (imported dynamically so its weight loads only
 * when a file is chosen) to surface a human-readable summary — with GPS called
 * out, because location is the field users most need to know is there. Reading
 * is entirely in-tab; nothing is uploaded.
 */

export interface MetadataField {
  label: string;
  value: string;
  /** Privacy-sensitive fields (location, device, personal) render highlighted. */
  sensitive?: boolean;
}

export interface MetadataSummary {
  fields: MetadataField[];
  hasGps: boolean;
  /** True when no readable metadata was found. */
  empty: boolean;
}

export async function readMetadata(file: Blob): Promise<MetadataSummary> {
  const exifr = await import('exifr');
  // gps:true asks exifr to also resolve latitude/longitude if present.
  const data: Record<string, unknown> | undefined = await exifr
    .parse(file, { gps: true, xmp: true, iptc: true })
    .catch(() => undefined);

  if (!data) return { fields: [], hasGps: false, empty: true };

  const fields: MetadataField[] = [];
  const push = (label: string, value: unknown, sensitive = false) => {
    if (value == null || value === '') return;
    fields.push({ label, value: String(value), sensitive });
  };

  const hasGps = data.latitude != null && data.longitude != null;
  if (hasGps) {
    push('Location', `${fmt(data.latitude)}, ${fmt(data.longitude)}`, true);
  }
  push('Camera', join([data.Make, data.Model]), true);
  push('Lens', data.LensModel);
  push('Taken', formatDate(data.DateTimeOriginal ?? data.CreateDate));
  push('Software', data.Software, true);
  push('Artist', data.Artist ?? data.Creator, true);
  push('Copyright', data.Copyright);
  push('Dimensions', data.ExifImageWidth && data.ExifImageHeight ? `${data.ExifImageWidth}×${data.ExifImageHeight}` : undefined);
  push('Orientation', typeof data.Orientation === 'number' ? String(data.Orientation) : undefined);

  return { fields, hasGps, empty: fields.length === 0 };
}

function fmt(n: unknown): string {
  return typeof n === 'number' ? n.toFixed(5) : String(n);
}
function join(parts: unknown[]): string {
  return parts.filter((p) => p != null && p !== '').join(' ');
}
function formatDate(d: unknown): string | undefined {
  // EXIF times carry no zone and exifr reads them as local time, so read them
  // back as local time too: toISOString would move them by the browser's offset.
  if (d instanceof Date && !isNaN(d.getTime())) {
    const p = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
  }
  return typeof d === 'string' ? d : undefined;
}

/**
 * Just the moment the shutter fired, as a Date.
 *
 * Separate from readMetadata because that one formats everything for display,
 * and a renamer needs the value rather than a rendering of it. Only the two
 * capture fields are asked for, so exifr can skip the rest of the file.
 *
 * Returns null rather than throwing: a photo with no EXIF is ordinary, not an
 * error, and the caller has something sensible to do about it.
 */
export async function readTakenDate(file: Blob): Promise<Date | null> {
  const exifr = await import('exifr');
  const data: Record<string, unknown> | undefined = await exifr
    .parse(file, { pick: ['DateTimeOriginal', 'CreateDate'] })
    .catch(() => undefined);
  const value = data?.DateTimeOriginal ?? data?.CreateDate;
  if (!(value instanceof Date)) return null;
  return Number.isNaN(value.getTime()) ? null : value;
}
