import { describe, it, expect } from 'vitest';
import { browserReport, CAPABILITY_LABELS, type BrowserSnapshot } from './report';
import type { Capability, CapabilitySnapshot } from '../capability';

const caps = (on: Capability[]): CapabilitySnapshot =>
  Object.fromEntries(Object.keys(CAPABILITY_LABELS).map((k) => [k, on.includes(k as Capability)])) as CapabilitySnapshot;

const base: BrowserSnapshot = {
  userAgent:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  screen: { width: 1920, height: 1080 },
  viewport: { width: 1280, height: 720 },
  devicePixelRatio: 1.25,
  languages: ['en-GB', 'en'],
  timeZone: 'Europe/London',
  colorScheme: 'dark',
  maxTouchPoints: 0,
  coarsePointer: false,
  cookiesEnabled: true,
  online: true,
  cores: 8,
  capabilities: caps(['webWorkers', 'wasm', 'webCrypto']),
};

const find = (s: BrowserSnapshot) => {
  const rows = browserReport(s).flatMap((sec) => sec.rows);
  return (label: string) => rows.find((r) => r.label === label)?.value;
};

describe('the browser report', () => {
  it('reads the user agent into browser, engine, system and device', () => {
    const v = find(base);
    expect(v('Browser')).toBe('Chrome 131.0.0.0');
    expect(v('Engine')).toBe('Blink 131.0.0.0');
    expect(v('Operating system')).toBe('Windows 10 or 11');
    expect(v('Device type')).toBe('Desktop or laptop');
    expect(v('User agent')).toBe(base.userAgent);
  });
  it('gives the screen in CSS pixels and in device pixels', () => {
    const v = find(base);
    expect(v('Screen')).toBe('1920 × 1080');
    expect(v('Screen in device pixels')).toBe('2400 × 1350');
    expect(v('Viewport')).toBe('1280 × 720');
    expect(v('Device pixel ratio')).toBe('1.25');
  });
  it('reports locale, scheme, input and network facts in words', () => {
    const v = find(base);
    expect(v('Languages')).toBe('en-GB, en');
    expect(v('Time zone')).toBe('Europe/London');
    expect(v('Colour scheme')).toBe('Dark');
    expect(v('Touch')).toBe('No');
    expect(v('Cookies')).toBe('Enabled');
    expect(v('Online')).toBe('Yes');
    expect(v('CPU threads')).toBe('8');
  });
  it('says plainly when a value is not reported', () => {
    const v = find({ ...base, colorScheme: null, cores: undefined, languages: [], timeZone: '' });
    expect(v('Colour scheme')).toBe('No preference');
    expect(v('CPU threads')).toBe('Not reported');
    expect(v('Languages')).toBe('Not reported');
    expect(v('Time zone')).toBe('Not reported');
  });
  it('counts touch points, and names a coarse pointer', () => {
    expect(find({ ...base, maxTouchPoints: 5, coarsePointer: true })('Touch')).toBe('Yes, 5 touch points, touch is the main pointer');
    expect(find({ ...base, maxTouchPoints: 1 })('Touch')).toBe('Yes, 1 touch point');
  });
  it('lists every capability the site checks, yes or no', () => {
    const sections = browserReport(base);
    const capSection = sections.find((s) => s.title === 'Features YappyKit tools check')!;
    expect(capSection.rows).toHaveLength(Object.keys(CAPABILITY_LABELS).length);
    expect(capSection.rows.find((r) => r.label === 'Web Workers')?.value).toBe('Yes');
    expect(capSection.rows.find((r) => r.label === 'WebCodecs (video encode and decode)')?.value).toBe('No');
  });
  it('carries the parser’s warnings about what the string hides', () => {
    const notes = browserReport(base).map((s) => s.note ?? '').join(' ');
    expect(notes).toMatch(/Windows 11 also reports itself/);
  });
  it('survives an empty user agent', () => {
    expect(find({ ...base, userAgent: '' })('Browser')).toBe('Not reported');
  });
});
