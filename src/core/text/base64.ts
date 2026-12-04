import { DecodeError, badCharacter, bytesToText, textToBytes } from './decode-error';

/** Text to Base64, over its UTF-8 bytes (btoa alone throws on anything past Latin-1). */
export function encodeBase64(text: string, opts: { urlSafe?: boolean } = {}): string {
  const bytes = textToBytes(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  const out = btoa(binary);
  return opts.urlSafe ? out.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : out;
}

const fail = (why: string): never => {
  throw new DecodeError(`This is not valid Base64: ${why}`);
};

/**
 * Base64 back to text. Takes either alphabet, with or without padding, broken
 * across lines, or as a data URL, because those are the forms it gets pasted in.
 */
export function decodeBase64(input: string): string {
  let s = input.replace(/^\s*data:[^,]*;base64,/i, '');
  const bad = badCharacter(s, /[A-Za-z0-9+/\-_=\s]/);
  if (bad) {
    const at = bad.position + input.length - s.length;
    fail(`"${bad.char}" at position ${at} is not a Base64 character.`);
  }
  s = s.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');

  const body = s.replace(/=+$/, '');
  if (body.includes('=')) fail('"=" is padding and can only appear at the end.');
  if (s.length - body.length > 2) fail('it ends with more "=" padding than Base64 ever uses.');
  if (body.length % 4 === 1) {
    fail(`${body.length} characters cannot be Base64; one is missing or one too many.`);
  }

  const binary = atob(body + '='.repeat((4 - (body.length % 4)) % 4));
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return bytesToText(bytes, 'Base64');
}
