/**
 * The icon sizes an iOS app, an Android app and an installable web app need,
 * and where each file goes.
 *
 * Only settled figures are here:
 *   - iOS: Xcode 14 and later builds every size from one 1024 pixel icon, so
 *     the asset catalogue holds just that. The older per-size files (points at
 *     2x and 3x) come in a separate folder for projects that still list them.
 *     App Store icons may not be transparent, so iOS icons get the background.
 *   - Android: launcher icons are 48 dp, adaptive icon layers 108 dp, at
 *     mdpi 1x, hdpi 1.5x, xhdpi 2x, xxhdpi 3x and xxxhdpi 4x. Launchers mask
 *     the adaptive layer to a shape of their own, and only the centre 66 dp
 *     circle is sure to show. Google Play wants a 512 pixel icon, which
 *     sits in its own folder because nothing but resources may go in res.
 *   - Web: a manifest's 192 and 512 icons, the same as "maskable" icons whose
 *     content sits in the centre circle of 80% of the width, and the 180
 *     pixel apple-touch-icon.
 */
import { parseHex } from '../../css/colour';
import type { IconJob } from '../favicon/render';

export const IOS_SIZES = [
  { file: 'Icon-20@2x.png', size: 40 },
  { file: 'Icon-20@3x.png', size: 60 },
  { file: 'Icon-29@2x.png', size: 58 },
  { file: 'Icon-29@3x.png', size: 87 },
  { file: 'Icon-40@2x.png', size: 80 },
  { file: 'Icon-40@3x.png', size: 120 },
  { file: 'Icon-60@2x.png', size: 120 },
  { file: 'Icon-60@3x.png', size: 180 },
  { file: 'Icon-76@2x.png', size: 152 },
  { file: 'Icon-83.5@2x.png', size: 167 },
] as const;

const DENSITY = [
  ['mipmap-mdpi', 1],
  ['mipmap-hdpi', 1.5],
  ['mipmap-xhdpi', 2],
  ['mipmap-xxhdpi', 3],
  ['mipmap-xxxhdpi', 4],
] as const;

export const ANDROID_DENSITIES = DENSITY.map(([folder, k]) => ({ folder, launcher: 48 * k, adaptive: 108 * k }));

/** The share of an adaptive layer every launcher mask is sure to show: 66 of 108 dp. */
export const ADAPTIVE_SAFE = 66 / 108;
/** The share of a maskable web icon inside its safe circle. */
export const MASKABLE_SAFE = 0.8;

export interface AppIconOptions {
  /** Space around the picture inside its box, as a percentage of the box per side. */
  padding: number;
  /** Painted behind icons that may not be transparent. */
  background: string;
}

export function appIconPlan(o: AppIconOptions): IconJob[] {
  const pad = Math.max(0, Math.min(40, o.padding)) / 100;
  const art = (box: number) => box * (1 - 2 * pad);
  const bg = o.background;
  return [
    { path: 'ios/AppIcon.appiconset/AppIcon-1024.png', size: 1024, art: art(1), background: bg },
    ...IOS_SIZES.map((s) => ({ path: `ios/older-sizes/${s.file}`, size: s.size, art: art(1), background: bg })),
    ...ANDROID_DENSITIES.map((d) => ({ path: `android/${d.folder}/ic_launcher.png`, size: d.launcher, art: art(1), background: null })),
    ...ANDROID_DENSITIES.map((d) => ({ path: `android/${d.folder}/ic_launcher_foreground.png`, size: d.adaptive, art: art(ADAPTIVE_SAFE), background: null })),
    { path: 'google-play/icon-512.png', size: 512, art: art(1), background: bg },
    { path: 'web/icon-192.png', size: 192, art: art(1), background: null },
    { path: 'web/icon-512.png', size: 512, art: art(1), background: null },
    { path: 'web/icon-maskable-192.png', size: 192, art: art(MASKABLE_SAFE), background: bg },
    { path: 'web/icon-maskable-512.png', size: 512, art: art(MASKABLE_SAFE), background: bg },
    { path: 'web/apple-touch-icon.png', size: 180, art: art(1), background: bg },
  ];
}

/** The asset catalogue's index for a single 1024 pixel icon. */
export function iosContentsJson(): string {
  return JSON.stringify(
    {
      images: [{ filename: 'AppIcon-1024.png', idiom: 'universal', platform: 'ios', size: '1024x1024' }],
      info: { author: 'xcode', version: 1 },
    },
    null,
    2,
  );
}

/** res/mipmap-anydpi-v26/ic_launcher.xml: the two layers of the adaptive icon. */
export function adaptiveIconXml(): string {
  return [
    '<?xml version="1.0" encoding="utf-8"?>',
    '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">',
    '    <background android:drawable="@color/ic_launcher_background"/>',
    '    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>',
    '</adaptive-icon>',
    '',
  ].join('\n');
}

/** res/values/ic_launcher_background.xml. Android colour resources are hex only. */
export function backgroundColorXml(color: string): string {
  const rgb = parseHex(color) ?? { r: 255, g: 255, b: 255 };
  const hex = `#${[rgb.r, rgb.g, rgb.b].map((v) => v.toString(16).padStart(2, '0')).join('')}`.toUpperCase();
  return ['<?xml version="1.0" encoding="utf-8"?>', '<resources>', `    <color name="ic_launcher_background">${hex}</color>`, '</resources>', ''].join('\n');
}

/** The text files that sit beside the PNGs, as path and content. */
export function appIconTextFiles(background: string): { path: string; text: string }[] {
  return [
    { path: 'ios/AppIcon.appiconset/Contents.json', text: iosContentsJson() },
    { path: 'android/mipmap-anydpi-v26/ic_launcher.xml', text: adaptiveIconXml() },
    { path: 'android/values/ic_launcher_background.xml', text: backgroundColorXml(background) },
  ];
}
