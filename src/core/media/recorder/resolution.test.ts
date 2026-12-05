import { describe, expect, it } from 'vitest';
import { resolutionReport, videoConstraints } from './resolution';

describe('videoConstraints', () => {
  it('asks for the target as an ideal, never exact, so a smaller camera still starts', () => {
    expect(videoConstraints('720p', null)).toEqual({ width: { ideal: 1280 }, height: { ideal: 720 } });
    expect(videoConstraints('1080p', 'cam-2')).toEqual({
      width: { ideal: 1920 },
      height: { ideal: 1080 },
      deviceId: { exact: 'cam-2' },
    });
  });
});

describe('resolutionReport', () => {
  it('says plainly when the camera gave what was asked', () => {
    expect(resolutionReport('720p', 1280, 720)).toEqual({ met: true, text: 'The camera is sending 1280 × 720 (720p).' });
  });

  it('says plainly when the camera gave less', () => {
    expect(resolutionReport('1080p', 1280, 720)).toEqual({
      met: false,
      text: 'You asked for 1080p; this camera is sending 1280 × 720 (720p), its best at that setting.',
    });
    expect(resolutionReport('720p', 640, 480).text).toContain('640 × 480 (480p)');
  });

  it('counts a portrait frame by its short edge', () => {
    expect(resolutionReport('720p', 720, 1280).met).toBe(true);
    expect(resolutionReport('720p', 1000, 600).text).toBe('You asked for 720p; this camera is sending 1000 × 600, its best at that setting.');
  });
});
