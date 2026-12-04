import { describe, it, expect } from 'vitest';
import { parseUserAgent } from './parse';

/** Real strings, as browsers and tools sent them in 2024 and 2025. */
const UA = {
  chromeWin:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  chromeMac:
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  chromeAndroid:
    'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
  chromeIos:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.6778.73 Mobile/15E148 Safari/604.1',
  safariIos:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
  safariMac:
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15',
  ipadOld:
    'Mozilla/5.0 (iPad; CPU OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1',
  firefoxWin: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:133.0) Gecko/20100101 Firefox/133.0',
  firefoxLinux: 'Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0',
  edge:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.2903.86',
  samsung:
    'Mozilla/5.0 (Linux; Android 13; SM-S911B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/23.0 Chrome/115.0.0.0 Mobile Safari/537.36',
  androidTablet:
    'Mozilla/5.0 (Linux; Android 13; SM-X700) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  opera:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36 OPR/115.0.0.0',
  chromeOs:
    'Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  googlebot: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
  googlebotPhone:
    'Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.6778.69 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
  curl: 'curl/8.5.0',
  ie11: 'Mozilla/5.0 (Windows NT 6.1; Trident/7.0; rv:11.0) like Gecko',
};

const brief = (s: string) => {
  const r = parseUserAgent(s);
  return [r.browser.name, r.browser.version, r.engine.name, r.os.name, r.os.version, r.device];
};

describe('reading a user-agent string', () => {
  it('Chrome on Windows', () => {
    expect(brief(UA.chromeWin)).toEqual(['Chrome', '131.0.0.0', 'Blink', 'Windows', '10 or 11', 'desktop']);
  });
  it('Chrome on a Mac', () => {
    expect(brief(UA.chromeMac)).toEqual(['Chrome', '131.0.0.0', 'Blink', 'macOS', '10.15.7', 'desktop']);
  });
  it('Chrome on an Android phone, with its hidden model', () => {
    const r = parseUserAgent(UA.chromeAndroid);
    expect(brief(UA.chromeAndroid)).toEqual(['Chrome', '131.0.0.0', 'Blink', 'Android', '10', 'mobile']);
    expect(r.notes.join(' ')).toMatch(/hides the real model/);
  });
  it('Chrome on an iPhone runs on WebKit, as every iOS browser must', () => {
    const r = parseUserAgent(UA.chromeIos);
    expect(brief(UA.chromeIos)).toEqual(['Chrome', '131.0.6778.73', 'WebKit', 'iOS', '17.5', 'mobile']);
    expect(r.notes.join(' ')).toMatch(/Every browser on iOS/);
  });
  it('Safari on an iPhone', () => {
    expect(brief(UA.safariIos)).toEqual(['Safari', '17.5', 'WebKit', 'iOS', '17.5', 'mobile']);
  });
  it('Safari on a Mac, which an iPad in desktop mode also claims to be', () => {
    const r = parseUserAgent(UA.safariMac);
    expect(brief(UA.safariMac)).toEqual(['Safari', '17.5', 'WebKit', 'macOS', '10.15.7', 'desktop']);
    expect(r.notes.join(' ')).toMatch(/iPad/);
    expect(r.notes.join(' ')).toMatch(/frozen at 10\.15\.7/);
  });
  it('an older iPad that still says so', () => {
    expect(brief(UA.ipadOld)).toEqual(['Safari', '16.6', 'WebKit', 'iPadOS', '16.6', 'tablet']);
  });
  it('Firefox on Windows and Linux', () => {
    expect(brief(UA.firefoxWin)).toEqual(['Firefox', '133.0', 'Gecko', 'Windows', '10 or 11', 'desktop']);
    expect(brief(UA.firefoxLinux)).toEqual(['Firefox', '133.0', 'Gecko', 'Linux', '', 'desktop']);
  });
  it('Edge, Opera and Samsung Internet, not the Chrome they also mention', () => {
    expect(brief(UA.edge)).toEqual(['Microsoft Edge', '131.0.2903.86', 'Blink', 'Windows', '10 or 11', 'desktop']);
    expect(brief(UA.opera)).toEqual(['Opera', '115.0.0.0', 'Blink', 'Windows', '10 or 11', 'desktop']);
    expect(brief(UA.samsung)).toEqual(['Samsung Internet', '23.0', 'Blink', 'Android', '13', 'mobile']);
    expect(parseUserAgent(UA.samsung).model).toBe('SM-S911B');
  });
  it('an Android tablet, which leaves out "Mobile"', () => {
    expect(parseUserAgent(UA.androidTablet).device).toBe('tablet');
  });
  it('ChromeOS and old Internet Explorer', () => {
    expect(brief(UA.chromeOs)).toEqual(['Chrome', '131.0.0.0', 'Blink', 'ChromeOS', '', 'desktop']);
    expect(brief(UA.ie11)).toEqual(['Internet Explorer', '11.0', 'Trident', 'Windows', '7', 'desktop']);
  });
  it('crawlers and scripts, even when they borrow a phone browser’s string', () => {
    expect(brief(UA.googlebot)).toEqual(['Googlebot', '2.1', '', '', '', 'bot']);
    expect(brief(UA.googlebotPhone)).toEqual(['Googlebot', '2.1', 'Blink', 'Android', '6.0.1', 'bot']);
    expect(brief(UA.curl)).toEqual(['curl', '8.5.0', '', '', '', 'bot']);
    expect(parseUserAgent(UA.googlebot).notes.join(' ')).toMatch(/Anyone can send/);
  });
  it('says Windows 10 and 11 cannot be told apart', () => {
    expect(parseUserAgent(UA.chromeWin).notes.join(' ')).toMatch(/Windows 11 also reports/);
  });
  it('asks for a string when given none, and admits when it knows nothing', () => {
    expect(() => parseUserAgent('  ')).toThrow(/Paste a user-agent/);
    expect(brief('hello there')).toEqual(['Unknown', '', '', '', '', 'unknown']);
  });
});
