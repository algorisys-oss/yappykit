import { isSandboxRoute } from '../playground/srcdoc';

/**
 * Routes whose response headers matter to the code on the page.
 *
 * Headers belong to the document, not the route, so a client-side navigation
 * keeps the headers of whatever page the visitor booted on. Two kinds of route
 * cannot live with that:
 *
 *  - ISOLATED: served with COOP/COEP for SharedArrayBuffer. qpdf hangs without
 *    it and threaded ffmpeg drops to one thread, so arriving by an in-app link
 *    showed "this browser cannot run it" until the page was reloaded.
 *  - SANDBOX: the code playgrounds' frame-src policy (../playground/srcdoc).
 *
 * The router (src/index.tsx) loads a real document whenever a navigation
 * crosses into or out of either, and the prerender writes the headers
 * (src/prerender/render.ts buildHeaders) from this same list.
 */
export const ISOLATED_ROUTES = ['video-compress', 'pdf-password', 'pdf-restrict', 'unlock-pdf'] as const;

export const isIsolatedRoute = (key: string | undefined): boolean =>
  key !== undefined && (ISOLATED_ROUTES as readonly string[]).includes(key);

export const needsOwnDocument = (key: string | undefined): boolean => isIsolatedRoute(key) || isSandboxRoute(key);
