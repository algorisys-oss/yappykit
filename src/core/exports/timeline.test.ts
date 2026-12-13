import { describe, expect, it } from 'vitest';
import { haversine, timelineReport } from './timeline';

const f = (name: string, v: unknown) => ({ name, text: typeof v === 'string' ? v : JSON.stringify(v) });
const E7 = (d: number) => Math.round(d * 1e7);

// Old Takeout: Semantic Location History/2025/2025_MARCH.json
const semantic = {
  timelineObjects: [
    { placeVisit: { location: { latitudeE7: E7(19.07), longitudeE7: E7(72.87), name: 'Home', placeId: 'h', semanticType: 'TYPE_HOME' }, duration: { startTimestamp: '2025-03-01T00:00:00Z', endTimestamp: '2025-03-01T08:00:00Z' } } },
    { activitySegment: { startLocation: { latitudeE7: E7(19.07), longitudeE7: E7(72.87) }, endLocation: { latitudeE7: E7(19.11), longitudeE7: E7(72.9) }, duration: { startTimestamp: '2025-03-01T08:00:00Z', endTimestamp: '2025-03-01T08:30:00Z' }, distance: 6000, activityType: 'IN_PASSENGER_VEHICLE' } },
    { placeVisit: { location: { latitudeE7: E7(19.11), longitudeE7: E7(72.9), name: 'Office Tower', address: 'Andheri', placeId: 'w' }, duration: { startTimestampMs: String(Date.parse('2025-03-01T08:30:00Z')), endTimestampMs: String(Date.parse('2025-03-01T17:30:00Z')) } } },
    { activitySegment: { startLocation: { latitudeE7: E7(19.11), longitudeE7: E7(72.9) }, endLocation: { latitudeE7: E7(19.07), longitudeE7: E7(72.87) }, duration: { startTimestamp: '2025-03-01T17:30:00Z', endTimestamp: '2025-03-01T18:00:00Z' }, distance: 1500, activityType: 'WALKING', waypointPath: { waypoints: [{ latE7: E7(19.09), lngE7: E7(72.88) }] } } },
  ],
};

// New Android on-device export: Timeline.json
const android = {
  semanticSegments: [
    { startTime: '2026-05-01T09:00:00.000+05:30', endTime: '2026-05-01T12:00:00.000+05:30', visit: { topCandidate: { placeId: 'h2', semanticType: 'HOME', placeLocation: { latLng: '12.97°, 77.59°' } } } },
    { startTime: '2026-05-01T12:00:00.000+05:30', endTime: '2026-05-01T14:00:00.000+05:30', activity: { start: { latLng: '12.97°, 77.59°' }, end: { latLng: '13.2°, 77.7°' }, distanceMeters: 30000, topCandidate: { type: 'IN_BUS' } } },
    { startTime: '2026-05-01T12:00:00.000+05:30', endTime: '2026-05-01T14:00:00.000+05:30', timelinePath: [{ point: '12.98°, 77.6°', time: '2026-05-01T12:30:00.000+05:30' }, { point: '13.1°, 77.65°', time: '2026-05-01T13:15:00.000+05:30' }] },
    { startTime: '2026-05-02T09:00:00.000+05:30', endTime: '2026-05-02T13:00:00.000+05:30', activity: { start: { latLng: '13.2°, 77.7°' }, end: { latLng: '28.56°, 77.1°' }, distanceMeters: 1700000, topCandidate: { type: 'FLYING' } } },
    { startTime: '2026-05-02T14:00:00.000+05:30', endTime: '2026-05-02T20:00:00.000+05:30', visit: { topCandidate: { placeId: 'd', semanticType: 'UNKNOWN', placeLocation: { latLng: '28.6139°, 77.209°' } } } },
  ],
  rawSignals: [],
  userLocationProfile: { frequentPlaces: [{ placeId: 'h2', placeLocation: '12.97°, 77.59°', label: 'HOME' }] },
};

// iOS export: a top-level array with geo: strings
const ios = [
  { startTime: '2026-07-01T08:00:00.000+01:00', endTime: '2026-07-01T09:00:00.000+01:00', activity: { start: 'geo:51.5,-0.12', end: 'geo:51.52,-0.1', distanceMeters: '2500.0', topCandidate: { type: 'walking', probability: '0.9' } } },
  { startTime: '2026-07-01T09:00:00.000+01:00', endTime: '2026-07-01T17:00:00.000+01:00', visit: { topCandidate: { placeID: 'o', semanticType: 'Work', placeLocation: 'geo:51.52,-0.1' } } },
  { startTime: '2026-07-01T09:00:00.000+01:00', endTime: '2026-07-01T10:00:00.000+01:00', timelinePath: [{ point: 'geo:51.51,-0.11', durationMinutesOffsetFromStartTime: '20' }] },
];

describe('timelineReport', () => {
  it('reads old Takeout semantic history: modes, places by name, home and paths', () => {
    const r = timelineReport([f('Semantic Location History/2025/2025_MARCH.json', semantic)]);
    expect(r.source).toBe('semantic');
    expect(r.years).toEqual([2025]);
    const s = r.summaries.all!;
    expect(s.meters).toBe(7500);
    expect(s.modes.map((m) => [m.name, m.meters])).toEqual([['Driving', 6000], ['Walking', 1500]]);
    expect(s.movingMs).toBe(60 * 60_000);
    expect(s.topPlaces[0]).toMatchObject({ name: 'Office Tower', sub: 'Andheri', visits: 1 });
    expect(s.topPlaces[0]!.ms).toBe(9 * 3600_000);
    expect(r.home?.label).toBe('Home');
    expect(s.days).toBe(1);
    // A drive and a walk with one waypoint: 2 + 3 points, and two stops.
    expect(s.trace.lines.map((l) => l.length / 2)).toEqual([2, 3]);
    expect(s.trace.stops.length / 2).toBe(2);
  });

  it('reads the Android on-device Timeline.json, labels home, and finds the farthest place', () => {
    const r = timelineReport([f('Timeline.json', android)]);
    const s = r.summaries['2026']!;
    expect(s.modes.map((m) => m.name)).toEqual(['Flying', 'Bus']);
    expect(s.meters).toBe(1_730_000);
    expect(r.home?.label).toBe('Home');
    expect(s.topPlaces.map((p) => p.name)).toContain('Home');
    expect(s.farthest?.km).toBeGreaterThan(1700);
    expect(s.farthest?.km).toBeLessThan(1800);
    // The path segment adds its points to the bus line it overlaps.
    expect(Math.max(...s.trace.lines.map((l) => l.length / 2))).toBe(4);
    expect(s.days).toBe(2);
  });

  it('reads the iOS array with geo: strings and string distances', () => {
    const r = timelineReport([f('location-history.json', ios)]);
    const s = r.summaries.all!;
    expect(s.modes).toEqual([{ name: 'Walking', meters: 2500, ms: 3600_000 }]);
    expect(s.topPlaces[0]!.name).toBe('Work');
  });

  it('falls back to raw points from Records.json, read without parsing the whole file', () => {
    const records = `{\n  "locations": [{\n    "latitudeE7": ${E7(48.85)},\n    "longitudeE7": ${E7(2.35)},\n    "accuracy": 20,\n    "timestamp": "2024-02-01T10:00:00.000Z"\n  }, {\n    "latitudeE7": ${E7(48.86)},\n    "longitudeE7": ${E7(2.36)},\n    "timestampMs": "${Date.parse('2024-02-02T10:00:00Z')}"\n  }]\n}`;
    const r = timelineReport([f('Takeout/Location History/Records.json', records)]);
    expect(r.source).toBe('records');
    expect(r.years).toEqual([2024]);
    expect(r.summaries.all!.days).toBe(2);
    expect(r.summaries.all!.trace.lines[0]!.length / 2).toBe(2);
    expect(r.summaries.all!.modes).toEqual([]);
  });

  it('prefers trips and places over raw points when both are given, and counts overlaps once', () => {
    const r = timelineReport([f('Records.json', '{"locations":[]}'), f('2025_MARCH.json', semantic), f('copy/2025_MARCH.json', semantic)]);
    expect(r.source).toBe('semantic');
    expect(r.summaries.all!.meters).toBe(7500);
  });

  it('caps the trace so a decade of history still draws', () => {
    const segs = Array.from({ length: 3000 }, (_, i) => ({
      startTime: new Date(Date.UTC(2020, 0, 1) + i * 3600_000).toISOString(),
      endTime: new Date(Date.UTC(2020, 0, 1) + i * 3600_000 + 1800_000).toISOString(),
      timelinePath: Array.from({ length: 30 }, (_, k) => ({ point: `${10 + k / 1000}°, ${20 + i / 1000}°`, time: new Date(Date.UTC(2020, 0, 1) + i * 3600_000 + k * 60_000).toISOString() })),
    }));
    const s = timelineReport([f('Timeline.json', { semanticSegments: segs })]).summaries.all!;
    const points = s.trace.lines.reduce((n, l) => n + l.length / 2, 0);
    expect(points).toBeLessThanOrEqual(40_000);
    expect(points).toBeGreaterThan(5_000);
  });

  it('explains a file that is not location history', () => {
    expect(() => timelineReport([f('x.json', { hello: 1 })])).toThrow(/Timeline\.json/);
  });
});

describe('haversine', () => {
  it('measures Mumbai to Delhi as about 1,150 km', () => {
    expect(haversine(19.076, 72.8777, 28.6139, 77.209) / 1000).toBeCloseTo(1150, -1);
  });
});
