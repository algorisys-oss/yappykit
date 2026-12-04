/**
 * The WIFI: text that phones join a network from, and reading it back.
 *
 * The format comes from the ZXing project and is what the iOS and Android
 * cameras understand: WIFI:T:<security>;S:<name>;P:<password>;H:true;;
 * Inside a value, \ ; , : and " are escaped with a backslash. A name or
 * password with an unescaped semicolon is the usual reason a code "does not
 * work", so the escaping is the point of this module.
 */

export type WifiSecurity = 'WPA' | 'WEP' | 'nopass';

export interface WifiNetwork {
  ssid: string;
  password: string;
  security: WifiSecurity;
  hidden: boolean;
}

export function escapeWifi(value: string): string {
  return value.replace(/[\\;,:"]/g, (c) => `\\${c}`);
}

export function wifiPayload(net: WifiNetwork): string {
  if (net.ssid === '') throw new Error('Type the network name (the SSID), exactly as your devices show it.');
  let s = `WIFI:T:${net.security};S:${escapeWifi(net.ssid)};`;
  if (net.security !== 'nopass') s += `P:${escapeWifi(net.password)};`;
  if (net.hidden) s += 'H:true;';
  return `${s};`;
}

/** Problems a phone would hit when joining; empty when there are none. */
export function wifiWarnings(net: WifiNetwork): string[] {
  const out: string[] = [];
  const p = net.password;
  if (net.security === 'WPA' && !(p.length >= 8 && p.length <= 63) && !/^[0-9a-f]{64}$/i.test(p))
    out.push(`A WPA password is 8 to 63 characters long. This one is ${p.length}, so phones will refuse it.`);
  if (net.security === 'WEP' && ![5, 13].includes(p.length) && !/^([0-9a-f]{10}|[0-9a-f]{26})$/i.test(p))
    out.push('A WEP key is 5 or 13 characters, or 10 or 26 hex digits. This one is neither, so phones will refuse it.');
  if (net.ssid.length > 32) out.push('A network name is at most 32 bytes. Check it against your router.');
  return out;
}

/** Split on unescaped semicolons and unescape each field. */
export function parseWifi(text: string): WifiNetwork | null {
  if (!/^WIFI:/i.test(text)) return null;
  const fields: Record<string, string> = {};
  let key = '';
  let value = '';
  let inValue = false;
  const body = text.slice(5);
  for (let i = 0; i < body.length; i++) {
    const c = body[i]!;
    if (c === '\\' && i + 1 < body.length) {
      (inValue ? (value += body[++i]) : (key += body[++i]));
      continue;
    }
    if (!inValue && c === ':') {
      inValue = true;
      continue;
    }
    if (c === ';') {
      if (key) fields[key.toUpperCase()] = value;
      key = '';
      value = '';
      inValue = false;
      continue;
    }
    if (inValue) value += c;
    else key += c;
  }
  if (key) fields[key.toUpperCase()] = value;
  if (fields.S === undefined) return null;
  const t = (fields.T ?? 'nopass').toUpperCase();
  const security: WifiSecurity = t === 'WEP' ? 'WEP' : t === 'NOPASS' || t === '' ? 'nopass' : 'WPA';
  return { ssid: fields.S, password: security === 'nopass' ? '' : (fields.P ?? ''), security, hidden: (fields.H ?? '').toLowerCase() === 'true' };
}
