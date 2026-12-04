import { describe, it, expect } from 'vitest';
import { wifiPayload, parseWifi, escapeWifi, wifiWarnings } from './wifi';

describe('escapeWifi', () => {
  it('puts a backslash before each of \\ ; , : and "', () => {
    expect(escapeWifi('a\\b;c,d:e"f')).toBe('a\\\\b\\;c\\,d\\:e\\"f');
    expect(escapeWifi('plain name')).toBe('plain name');
  });
});

describe('wifiPayload', () => {
  it('builds the WIFI: string phones read', () => {
    expect(wifiPayload({ ssid: 'Home', password: 'secret123', security: 'WPA', hidden: false })).toBe('WIFI:T:WPA;S:Home;P:secret123;;');
  });

  it('escapes the name and password', () => {
    expect(wifiPayload({ ssid: 'Cafe;Guest', password: 'p:a,s"s\\', security: 'WPA', hidden: false })).toBe(
      'WIFI:T:WPA;S:Cafe\\;Guest;P:p\\:a\\,s\\"s\\\\;;',
    );
  });

  it('leaves the password out of an open network and marks a hidden one', () => {
    expect(wifiPayload({ ssid: 'Open', password: 'ignored', security: 'nopass', hidden: true })).toBe('WIFI:T:nopass;S:Open;H:true;;');
  });

  it('needs a network name', () => {
    expect(() => wifiPayload({ ssid: '', password: 'x', security: 'WPA', hidden: false })).toThrow(/name/);
  });
});

describe('parseWifi', () => {
  it('reads back what wifiPayload wrote, escapes and all', () => {
    const net = { ssid: 'Cafe;Guest:2', password: 'p:a,s"s\\;', security: 'WEP' as const, hidden: true };
    expect(parseWifi(wifiPayload(net))).toEqual(net);
  });

  it('reads fields in any order and is not fooled by text that is not Wi-Fi', () => {
    expect(parseWifi('WIFI:S:Net;T:WPA;P:pw;;')).toEqual({ ssid: 'Net', password: 'pw', security: 'WPA', hidden: false });
    expect(parseWifi('https://example.com')).toBeNull();
  });
});

describe('wifiWarnings', () => {
  it('flags passwords a phone will refuse', () => {
    expect(wifiWarnings({ ssid: 'a', password: 'short', security: 'WPA', hidden: false })[0]).toMatch(/8 to 63/);
    expect(wifiWarnings({ ssid: 'a', password: 'longenough', security: 'WPA', hidden: false })).toEqual([]);
    expect(wifiWarnings({ ssid: 'a', password: 'abcde', security: 'WEP', hidden: false })).toEqual([]);
    expect(wifiWarnings({ ssid: 'a', password: 'abcdef', security: 'WEP', hidden: false })[0]).toMatch(/WEP/);
  });
});
