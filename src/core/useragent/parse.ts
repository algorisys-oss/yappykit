/**
 * A user-agent string read the way a person would read it: which browser, which
 * engine, which system, which kind of device.
 *
 * User-agent strings are a pile of historical lies (every browser claims to be
 * "Mozilla", Chrome claims to be Safari, Edge claims to be Chrome), so the
 * order of the checks below is the whole trick: the most specific name wins.
 * Where the string is known to mislead, the result carries a note saying so
 * rather than presenting a guess as a fact.
 */

export type DeviceType = 'desktop' | 'mobile' | 'tablet' | 'bot' | 'unknown';

export interface NameVersion {
  name: string;
  version: string;
}

export interface UserAgentInfo {
  browser: NameVersion;
  engine: NameVersion;
  os: NameVersion;
  device: DeviceType;
  /** A phone or tablet model, when the string gives a real one. */
  model?: string;
  /** Where this string is known to say something untrue, in plain words. */
  notes: string[];
}

const BOTS: [RegExp, string][] = [
  [/Googlebot(?:-[A-Za-z]+)?\/([\d.]+)/, 'Googlebot'],
  [/bingbot\/([\d.]+)/i, 'Bingbot'],
  [/DuckDuckBot(?:-Https)?\/([\d.]+)/, 'DuckDuckBot'],
  [/YandexBot\/([\d.]+)/, 'YandexBot'],
  [/Baiduspider\/([\d.]+)/, 'Baiduspider'],
  [/Applebot\/([\d.]+)/, 'Applebot'],
  [/facebookexternalhit\/([\d.]+)/, 'Facebook link preview'],
  [/Twitterbot\/([\d.]+)/, 'Twitterbot'],
  [/GPTBot\/([\d.]+)/, 'GPTBot'],
];

const TOOLS = /^(curl|Wget|python-requests|Python-urllib|PostmanRuntime|axios|node-fetch|undici|Go-http-client|okhttp|HTTPie|Java|libwww-perl)\/([\w.-]+)/i;

const BROWSERS: [RegExp, string][] = [
  [/(?:Edg|EdgA|EdgiOS)\/([\d.]+)/, 'Microsoft Edge'],
  [/(?:OPR|OPiOS)\/([\d.]+)/, 'Opera'],
  [/SamsungBrowser\/([\d.]+)/, 'Samsung Internet'],
  [/Vivaldi\/([\d.]+)/, 'Vivaldi'],
  [/YaBrowser\/([\d.]+)/, 'Yandex Browser'],
  [/UCBrowser\/([\d.]+)/, 'UC Browser'],
  [/CriOS\/([\d.]+)/, 'Chrome'],
  [/FxiOS\/([\d.]+)/, 'Firefox'],
  [/Firefox\/([\d.]+)/, 'Firefox'],
  [/Chromium\/([\d.]+)/, 'Chromium'],
  [/Chrome\/([\d.]+)/, 'Chrome'],
  [/Version\/([\d.]+).*Safari\//, 'Safari'],
  [/MSIE ([\d.]+)/, 'Internet Explorer'],
  [/Trident\/.*rv:([\d.]+)/, 'Internet Explorer'],
];

const WINDOWS: Record<string, string> = {
  '10.0': '10 or 11',
  '6.3': '8.1',
  '6.2': '8',
  '6.1': '7',
  '6.0': 'Vista',
  '5.1': 'XP',
};

const dots = (v: string) => v.replace(/_/g, '.');

function readOs(ua: string): NameVersion {
  let m: RegExpExecArray | null;
  if ((m = /\(iPad;.*? OS ([\d_]+)/.exec(ua))) return { name: 'iPadOS', version: dots(m[1]!) };
  if ((m = /(?:iPhone|iPod).*? OS ([\d_]+)/.exec(ua))) return { name: 'iOS', version: dots(m[1]!) };
  if ((m = /Android ([\d.]+)/.exec(ua))) return { name: 'Android', version: m[1]! };
  if ((m = /Windows NT ([\d.]+)/.exec(ua))) return { name: 'Windows', version: WINDOWS[m[1]!] ?? `NT ${m[1]}` };
  if (/Windows Phone/.test(ua)) return { name: 'Windows Phone', version: '' };
  if ((m = /Mac OS X ([\d_.]+)/.exec(ua))) return { name: 'macOS', version: dots(m[1]!) };
  if (/CrOS/.test(ua)) return { name: 'ChromeOS', version: '' };
  if (/Linux/.test(ua)) return { name: 'Linux', version: '' };
  return { name: '', version: '' };
}

function readEngine(ua: string, os: string): NameVersion {
  let m: RegExpExecArray | null;
  const webkit = /AppleWebKit\/([\d.]+)/.exec(ua);
  // Apple allows no other engine on iOS and iPadOS, whatever the app is called.
  if ((os === 'iOS' || os === 'iPadOS') && webkit) return { name: 'WebKit', version: webkit[1]! };
  if ((m = /Trident\/([\d.]+)/.exec(ua))) return { name: 'Trident', version: m[1]! };
  if ((m = /Chrome\/([\d.]+)/.exec(ua))) return { name: 'Blink', version: m[1]! };
  if (/Gecko\/\d/.test(ua) && (m = /rv:([\d.]+)/.exec(ua))) return { name: 'Gecko', version: m[1]! };
  if (webkit) return { name: 'WebKit', version: webkit[1]! };
  return { name: '', version: '' };
}

export function parseUserAgent(input: string): UserAgentInfo {
  const ua = input.trim();
  if (ua === '') throw new Error('Paste a user-agent string to read it.');
  const notes: string[] = [];

  const tool = TOOLS.exec(ua);
  if (tool) {
    return {
      browser: { name: tool[1]!, version: tool[2]! },
      engine: { name: '', version: '' },
      os: { name: '', version: '' },
      device: 'bot',
      notes: ['This is a program or script, not a browser. Scripts can send any user-agent string they like.'],
    };
  }

  const os = readOs(ua);
  const engine = readEngine(ua, os.name);

  let browser: NameVersion = { name: 'Unknown', version: '' };
  let device: DeviceType = 'unknown';
  for (const [re, name] of BOTS) {
    const m = re.exec(ua);
    if (m) {
      browser = { name, version: m[1]! };
      device = 'bot';
      notes.push(
        'Anyone can send this string. Proving a visit really came from this crawler takes a reverse DNS lookup of its IP address, which a web page cannot do.',
      );
      break;
    }
  }
  if (device !== 'bot') {
    if (/bot\b|crawler|spider|slurp/i.test(ua)) {
      const m = /([A-Za-z][\w-]*(?:bot|crawler|spider))\/([\d.]+)/i.exec(ua);
      browser = m ? { name: m[1]!, version: m[2]! } : { name: 'Unknown crawler', version: '' };
      device = 'bot';
    } else {
      for (const [re, name] of BROWSERS) {
        const m = re.exec(ua);
        if (m) {
          browser = { name, version: m[1]! };
          break;
        }
      }
      if (os.name === 'iPadOS' || /Tablet/.test(ua) || (os.name === 'Android' && !/Mobile/.test(ua))) device = 'tablet';
      else if (/Mobile|iPhone|iPod/.test(ua) || os.name === 'iOS') device = 'mobile';
      else if (os.name) device = 'desktop';
    }
  }

  let model: string | undefined;
  const android = /Android [\d.]+; ([^;)]+?)(?: Build\/[^;)]*)?\)/.exec(ua);
  if (android) {
    if (android[1] === 'K') {
      notes.push('The device model shows as "K" because Chrome hides the real model to make phones harder to fingerprint.');
    } else model = android[1];
  }

  if (os.name === 'Windows' && os.version === '10 or 11')
    notes.push('Windows 11 also reports itself as Windows NT 10.0, so this string cannot tell Windows 10 from 11.');
  if (os.name === 'macOS' && os.version === '10.15.7')
    notes.push('Browsers keep the macOS version frozen at 10.15.7, so the real version is probably newer.');
  if (os.name === 'macOS' && engine.name === 'WebKit')
    notes.push('An iPad asking for desktop sites sends this same Mac string, so this may be an iPad.');
  if ((os.name === 'iOS' || os.name === 'iPadOS') && browser.name !== 'Safari' && device !== 'bot')
    notes.push(`Every browser on iOS and iPadOS runs on Apple's WebKit engine, so this ${browser.name} renders pages like Safari.`);
  if (/(?:Chrome|Edg|OPR)\/\d+\.0\.0\.0/.test(ua) && device !== 'bot')
    notes.push('Chromium browsers now give only their major version here; the zeros after it are deliberate.');

  return { browser, engine, os, device, ...(model ? { model } : {}), notes };
}
