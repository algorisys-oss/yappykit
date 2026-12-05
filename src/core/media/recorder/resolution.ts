/**
 * Asking a camera for a resolution, and reporting what it really gave.
 *
 * The target is an `ideal`, not `exact`: an exact 1080p on a 720p webcam
 * fails outright, while ideal starts the camera at its nearest size. That
 * makes the report the honest part, since the camera may quietly give less.
 */
import { resolutionName } from '../diagnose';

export const RESOLUTION_TARGETS = {
  '720p': { width: 1280, height: 720 },
  '1080p': { width: 1920, height: 1080 },
} as const;

export type ResolutionTarget = keyof typeof RESOLUTION_TARGETS;

export function videoConstraints(target: ResolutionTarget, deviceId: string | null): MediaTrackConstraints {
  const t = RESOLUTION_TARGETS[target];
  const c: MediaTrackConstraints = { width: { ideal: t.width }, height: { ideal: t.height } };
  if (deviceId) c.deviceId = { exact: deviceId };
  return c;
}

export function resolutionReport(target: ResolutionTarget, width: number, height: number): { met: boolean; text: string } {
  const name = resolutionName(width, height);
  const size = `${width} × ${height}${name ? ` (${name})` : ''}`;
  const met = Math.min(width, height) >= RESOLUTION_TARGETS[target].height;
  return met
    ? { met, text: `The camera is sending ${size}.` }
    : { met, text: `You asked for ${target}; this camera is sending ${size}, its best at that setting.` };
}
