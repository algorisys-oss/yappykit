import { describe, it, expect } from 'vitest';
import { ISOLATED_ROUTES, needsOwnDocument } from './own-document';
import { SANDBOX_ROUTES } from '../playground/srcdoc';
import { buildHeaders } from '../../prerender/render';
import { pathFor } from '../../i18n/routes';

describe('routes served with their own response headers', () => {
  it('lists every tool that runs qpdf or the threaded ffmpeg as isolated', () => {
    expect([...ISOLATED_ROUTES].sort()).toEqual(['pdf-password', 'pdf-restrict', 'unlock-pdf', 'video-compress']);
  });

  it('asks for a full page load into or out of an isolated or sandboxed route', () => {
    for (const k of [...ISOLATED_ROUTES, ...SANDBOX_ROUTES]) expect(needsOwnDocument(k), k).toBe(true);
    expect(needsOwnDocument('word-counter')).toBe(false);
    expect(needsOwnDocument(undefined)).toBe(false);
  });

  it('sends the isolation headers for each isolated route, once per URL', () => {
    const headers = buildHeaders();
    for (const k of ISOLATED_ROUTES) {
      const block = new RegExp(`^${pathFor(k, 'en')}\\n  Cross-Origin-Opener-Policy: same-origin\\n  Cross-Origin-Embedder-Policy: require-corp`, 'm');
      expect(headers, k).toMatch(block);
    }
    const restrict = headers.split('\n').filter((l) => l === pathFor('pdf-restrict', 'en'));
    expect(restrict).toHaveLength(1);
  });
});
