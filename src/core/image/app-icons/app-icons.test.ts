import { describe, it, expect } from 'vitest';
import {
  ADAPTIVE_SAFE,
  ANDROID_DENSITIES,
  IOS_SIZES,
  MASKABLE_SAFE,
  adaptiveIconXml,
  appIconPlan,
  backgroundColorXml,
  iosContentsJson,
} from './app-icons';

describe('the size lists', () => {
  it('lists the iOS point sizes at 2x and 3x, and the 1024 App Store icon', () => {
    expect(IOS_SIZES.map((s) => [s.file, s.size])).toEqual([
      ['Icon-20@2x.png', 40],
      ['Icon-20@3x.png', 60],
      ['Icon-29@2x.png', 58],
      ['Icon-29@3x.png', 87],
      ['Icon-40@2x.png', 80],
      ['Icon-40@3x.png', 120],
      ['Icon-60@2x.png', 120],
      ['Icon-60@3x.png', 180],
      ['Icon-76@2x.png', 152],
      ['Icon-83.5@2x.png', 167],
    ]);
  });

  it('scales Android 48 dp launcher icons and 108 dp adaptive layers by density', () => {
    expect(ANDROID_DENSITIES.map((d) => [d.folder, d.launcher, d.adaptive])).toEqual([
      ['mipmap-mdpi', 48, 108],
      ['mipmap-hdpi', 72, 162],
      ['mipmap-xhdpi', 96, 216],
      ['mipmap-xxhdpi', 144, 324],
      ['mipmap-xxxhdpi', 192, 432],
    ]);
  });

  it('keeps the safe zones: 66 of 108 dp for adaptive icons, 80% for maskable', () => {
    expect(ADAPTIVE_SAFE).toBeCloseTo(66 / 108, 10);
    expect(MASKABLE_SAFE).toBe(0.8);
  });
});

describe('appIconPlan', () => {
  const plan = appIconPlan({ padding: 0, background: '#ff0000' });
  const by = (path: string) => plan.find((j) => j.path === path)!;

  it('writes 27 PNGs in ios, android, google-play and web folders, android holding only resources', () => {
    expect(plan.length).toBe(27);
    expect(new Set(plan.map((j) => j.path.split('/')[0]))).toEqual(new Set(['ios', 'android', 'google-play', 'web']));
    expect(new Set(plan.map((j) => j.path)).size).toBe(27);
    expect(plan.filter((j) => j.path.startsWith('android/')).every((j) => /^android\/mipmap-[a-z]+\//.test(j.path))).toBe(true);
  });

  it('fills iOS icons edge to edge on the background, since the App Store refuses transparency', () => {
    expect(by('ios/AppIcon.appiconset/AppIcon-1024.png')).toEqual({ path: 'ios/AppIcon.appiconset/AppIcon-1024.png', size: 1024, art: 1, background: '#ff0000' });
    expect(by('ios/older-sizes/Icon-83.5@2x.png').size).toBe(167);
  });

  it('keeps the adaptive foreground transparent and inside its safe zone', () => {
    const fg = by('android/mipmap-xxxhdpi/ic_launcher_foreground.png');
    expect(fg.size).toBe(432);
    expect(fg.background).toBeNull();
    expect(fg.art).toBeCloseTo(66 / 108, 10);
  });

  it('puts maskable web icons inside the 80% circle on the background, and plain ones edge to edge', () => {
    expect(by('web/icon-maskable-512.png')).toEqual({ path: 'web/icon-maskable-512.png', size: 512, art: 0.8, background: '#ff0000' });
    expect(by('web/icon-512.png')).toEqual({ path: 'web/icon-512.png', size: 512, art: 1, background: null });
    expect(by('web/apple-touch-icon.png').background).toBe('#ff0000');
    expect(by('google-play/icon-512.png').size).toBe(512);
  });

  it('shrinks the picture by the padding on each side, inside whatever box it has', () => {
    const padded = appIconPlan({ padding: 10, background: '#fff' });
    expect(padded.find((j) => j.path === 'web/icon-512.png')!.art).toBeCloseTo(0.8, 10);
    expect(padded.find((j) => j.path === 'web/icon-maskable-512.png')!.art).toBeCloseTo(0.64, 10);
  });

  it('clamps the padding to 0 to 40 percent', () => {
    expect(appIconPlan({ padding: 90, background: '#fff' })[0]!.art).toBeCloseTo(0.2, 10);
    expect(appIconPlan({ padding: -5, background: '#fff' })[0]!.art).toBe(1);
  });
});

describe('the text files', () => {
  it('writes the single-size Contents.json Xcode 14 and later reads', () => {
    expect(JSON.parse(iosContentsJson())).toEqual({
      images: [{ filename: 'AppIcon-1024.png', idiom: 'universal', platform: 'ios', size: '1024x1024' }],
      info: { author: 'xcode', version: 1 },
    });
  });

  it('writes the adaptive icon XML and its background colour', () => {
    expect(adaptiveIconXml()).toContain('<background android:drawable="@color/ic_launcher_background"/>');
    expect(adaptiveIconXml()).toContain('<foreground android:drawable="@mipmap/ic_launcher_foreground"/>');
    expect(backgroundColorXml('#1a2b3c')).toContain('<color name="ic_launcher_background">#1A2B3C</color>');
  });

  it('writes a colour Android can read, falling back to white for one it cannot', () => {
    expect(backgroundColorXml('#abc')).toContain('>#AABBCC<');
    expect(backgroundColorXml('tomato')).toContain('>#FFFFFF<');
  });
});
