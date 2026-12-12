/**
 * What a browser says about itself, laid out for a bug report.
 *
 * The page gathers the raw values (navigator, screen, matchMedia, the
 * capability snapshot) and this turns them into labelled rows. Kept apart from
 * the DOM so every wording, and every "not reported", is tested.
 */
import { parseUserAgent, type DeviceType } from './parse';
import type { Capability, CapabilitySnapshot } from '../capability';

export interface BrowserSnapshot {
  userAgent: string;
  screen: { width: number; height: number };
  viewport: { width: number; height: number };
  devicePixelRatio: number;
  languages: readonly string[];
  timeZone: string;
  /** From prefers-color-scheme; null when the browser states no preference. */
  colorScheme: 'light' | 'dark' | null;
  maxTouchPoints: number;
  /** (pointer: coarse): the main pointer is a finger, not a mouse. */
  coarsePointer: boolean;
  cookiesEnabled: boolean;
  online: boolean;
  /** navigator.hardwareConcurrency. Some browsers leave it out or cap it. */
  cores: number | undefined;
  capabilities: CapabilitySnapshot;
}

export interface ReportRow {
  label: string;
  value: string;
  hint?: string;
}

export interface ReportSection {
  title: string;
  rows: ReportRow[];
  note?: string;
}

/** Every capability the site gates tools on, in words a bug report reader knows. */
export const CAPABILITY_LABELS: Record<Capability, string> = {
  webWorkers: 'Web Workers',
  wasm: 'WebAssembly',
  webCrypto: 'Web Crypto (crypto.subtle)',
  ed25519: 'Ed25519 keys in Web Crypto',
  offscreenCanvas: 'OffscreenCanvas',
  createImageBitmap: 'createImageBitmap',
  webCodecs: 'WebCodecs (video encode and decode)',
  sharedArrayBuffer: 'SharedArrayBuffer',
  crossOriginIsolated: 'Cross-origin isolated (this page)',
  opfs: 'Origin private file system',
  webgpu: 'WebGPU',
  decompressionStream: 'DecompressionStream',
  localFonts: 'Local Font Access',
  audioOutputSelection: 'Choosing the audio output',
  timeZoneList: 'Full time zone list',
  barcodeDetector: 'BarcodeDetector',
  webAudio: 'Web Audio',
  mediaRecorder: 'MediaRecorder (saving recordings)',
  camera: 'Camera and microphone access',
  screenCapture: 'Screen sharing',
  gamepad: 'Gamepad API (game controllers)',
};

const DEVICE: Record<DeviceType, string> = {
  desktop: 'Desktop or laptop',
  mobile: 'Phone',
  tablet: 'Tablet',
  bot: 'Crawler, bot or script',
  unknown: 'Unknown',
};

const NOT_REPORTED = 'Not reported';
const size = (w: number, h: number) => `${w} × ${h}`;
const joined = (name: string, version: string) => (name ? `${name} ${version}`.trim() : NOT_REPORTED);

function touch(s: BrowserSnapshot): string {
  if (s.maxTouchPoints <= 0) return 'No';
  const points = `${s.maxTouchPoints} touch ${s.maxTouchPoints === 1 ? 'point' : 'points'}`;
  return `Yes, ${points}${s.coarsePointer ? ', touch is the main pointer' : ''}`;
}

export function browserReport(s: BrowserSnapshot): ReportSection[] {
  const ua = s.userAgent.trim() ? parseUserAgent(s.userAgent) : null;
  const dpr = s.devicePixelRatio;
  return [
    {
      title: 'Browser',
      rows: [
        { label: 'Browser', value: ua ? joined(ua.browser.name, ua.browser.version) : NOT_REPORTED },
        { label: 'Engine', value: ua ? joined(ua.engine.name, ua.engine.version) : NOT_REPORTED },
        { label: 'Operating system', value: ua ? joined(ua.os.name, ua.os.version) : NOT_REPORTED },
        { label: 'Device type', value: ua ? DEVICE[ua.device] : NOT_REPORTED },
        { label: 'User agent', value: s.userAgent || NOT_REPORTED },
      ],
      note: ua?.notes.length ? ua.notes.join(' ') : undefined,
    },
    {
      title: 'Screen',
      rows: [
        { label: 'Screen', value: size(s.screen.width, s.screen.height), hint: 'In CSS pixels, as pages see it.' },
        { label: 'Screen in device pixels', value: size(Math.round(s.screen.width * dpr), Math.round(s.screen.height * dpr)) },
        { label: 'Viewport', value: size(s.viewport.width, s.viewport.height), hint: 'The inside of this window. It changes as you resize it.' },
        { label: 'Device pixel ratio', value: String(dpr), hint: 'Zooming the page changes it too in Chrome, Edge and Firefox.' },
        { label: 'Colour scheme', value: s.colorScheme === 'dark' ? 'Dark' : s.colorScheme === 'light' ? 'Light' : 'No preference' },
      ],
    },
    {
      title: 'Locale and device',
      rows: [
        { label: 'Languages', value: s.languages.length ? s.languages.join(', ') : NOT_REPORTED },
        { label: 'Time zone', value: s.timeZone || NOT_REPORTED },
        { label: 'Touch', value: touch(s) },
        { label: 'Cookies', value: s.cookiesEnabled ? 'Enabled' : 'Disabled' },
        { label: 'Online', value: s.online ? 'Yes' : 'No', hint: 'What the browser believes. It can say yes on a network with no internet behind it.' },
        { label: 'CPU threads', value: s.cores ? String(s.cores) : NOT_REPORTED, hint: 'Some browsers round this or cap it, to make fingerprinting harder.' },
      ],
    },
    {
      title: 'Features YappyKit tools check',
      rows: (Object.keys(CAPABILITY_LABELS) as Capability[]).map((c) => ({
        label: CAPABILITY_LABELS[c],
        value: s.capabilities[c] ? 'Yes' : 'No',
      })),
      note: 'Present in this browser, on this page. A feature can exist and still be switched off by a policy or an extension.',
    },
  ];
}
