import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Blob as NodeBlob } from 'node:buffer';
import { viewExif, toDms, formatExposure, readExif } from './exif-view';

/** What exifr returns for tests/e2e/fixtures/exif-gps.jpg (dates are local wall-clock times). */
const FIXTURE: Record<string, unknown> = {
  Make: 'ExampleCam',
  Model: 'X100',
  Software: 'PhotoApp 2.1',
  ModifyDate: new Date(2024, 5, 1, 9, 0, 0),
  ExposureTime: 0.004,
  FNumber: 2.8,
  ISO: 200,
  DateTimeOriginal: new Date(2024, 5, 1, 9, 0, 0),
  FocalLength: 35,
  GPSVersionID: '2.3.0.0',
  GPSLatitudeRef: 'N',
  GPSLatitude: [48, 51, 29.64],
  GPSLongitudeRef: 'E',
  GPSLongitude: [2, 17, 40.2],
  GPSAltitudeRef: new Uint8Array([0]),
  GPSAltitude: 35,
  latitude: 48.85823333333334,
  longitude: 2.2944999999999998,
  MakerNote: new Uint8Array([1, 2, 3]),
  ColorSpace: 1,
};

const rows = (v: ReturnType<typeof viewExif>, title: string) =>
  Object.fromEntries((v.sections.find((s) => s.title === title)?.rows ?? []).map((r) => [r.label, r.value]));

describe('viewExif', () => {
  it('pulls out the location with decimal and DMS forms and the altitude', () => {
    const v = viewExif(FIXTURE);
    expect(v.gps).toEqual({
      lat: 48.85823333333334,
      lon: 2.2944999999999998,
      decimal: '48.85823, 2.29450',
      dms: '48°51\'29.6"N 2°17\'40.2"E',
      altitude: '35 m above sea level',
    });
    expect(rows(v, 'Location')).toMatchObject({ Coordinates: '48.85823, 2.29450', Altitude: '35 m above sea level' });
  });

  it('groups camera, exposure and dates in readable units', () => {
    const v = viewExif(FIXTURE);
    expect(rows(v, 'Camera')).toEqual({ Make: 'ExampleCam', Model: 'X100' });
    expect(rows(v, 'Exposure')).toEqual({ 'Shutter speed': '1/250 s', Aperture: 'f/2.8', ISO: '200', 'Focal length': '35 mm' });
    expect(rows(v, 'Dates')).toEqual({ Taken: '2024-06-01 09:00:00', Modified: '2024-06-01 09:00:00' });
    expect(rows(v, 'Software and people')).toEqual({ Software: 'PhotoApp 2.1' });
  });

  it('marks the fields that identify a person, place or device', () => {
    const v = viewExif(FIXTURE);
    const all = v.sections.flatMap((s) => s.rows);
    expect(all.find((r) => r.label === 'Coordinates')?.sensitive).toBe(true);
    expect(all.find((r) => r.label === 'Model')?.sensitive).toBe(true);
    expect(all.find((r) => r.label === 'ISO')?.sensitive).toBeFalsy();
  });

  it('lists leftover tags under Other, skipping binary blobs and raw GPS fields', () => {
    const other = rows(viewExif(FIXTURE), 'Other');
    expect(other).toEqual({ 'Color space': '1' });
  });

  it('counts tags and reports an empty file as empty', () => {
    expect(viewExif(undefined)).toEqual({ sections: [], gps: null, empty: true, tagCount: 0 });
    expect(viewExif({}).empty).toBe(true);
    expect(viewExif(FIXTURE).tagCount).toBeGreaterThan(10);
  });

  it('reads a southern, western location below sea level', () => {
    const v = viewExif({ latitude: -33.8688, longitude: -151.2093, GPSAltitude: 12, GPSAltitudeRef: 1 });
    expect(v.gps?.dms).toBe('33°52\'7.7"S 151°12\'33.5"W');
    expect(v.gps?.altitude).toBe('12 m below sea level');
  });
});

describe('formatting', () => {
  it('writes DMS with a hemisphere letter', () => {
    expect(toDms(48.85823333333334, true)).toBe('48°51\'29.6"N');
    expect(toDms(-0.5, false)).toBe('0°30\'0.0"W');
  });
  it('writes shutter speeds as fractions under a second', () => {
    expect(formatExposure(0.004)).toBe('1/250 s');
    expect(formatExposure(1 / 3)).toBe('1/3 s');
    expect(formatExposure(2)).toBe('2 s');
  });
});

describe('readExif', () => {
  it('reads the e2e fixture photo, location included', async () => {
    const bytes = readFileSync(resolve(__dirname, '../../../tests/e2e/fixtures/exif-gps.jpg'));
    const v = viewExif(await readExif(new NodeBlob([bytes]) as unknown as Blob));
    expect(v.gps?.decimal).toBe('48.85823, 2.29450');
    expect(v.sections.find((s) => s.title === 'Camera')?.rows.map((r) => r.value)).toEqual(['ExampleCam', 'X100']);
  });

  it('returns nothing for a file with no metadata', async () => {
    expect(await readExif(new NodeBlob(['not a photo']) as unknown as Blob)).toBeUndefined();
  });
});
