/**
 * What each tool needs from the browser.
 *
 * The declarations used to sit inside the route components, which meant only
 * the running tool could see them: the prerendered page could not say what a
 * tool needs, and a tool with no declaration at all was indistinguishable from
 * one that needs nothing. Both are answered here, in one table, which the
 * routes gate on and core/capability/support turns into a browser list.
 *
 * `required` missing means the tool cannot run and must say so. `preferred`
 * missing means it runs a slower or more manual path and should say that too.
 * Keep this honest: a capability listed here that the tool does not use makes
 * the support table lie in the cautious direction, which is still a lie.
 */
import type { CapabilitySpec } from '@core/capability';
import { isEnglishTool, type AnyToolKey, type ToolKey } from '../i18n/routes';
import { ENGLISH_TOOLS } from '../catalogue/registry';

export const TOOL_CAPABILITIES: Record<ToolKey, CapabilitySpec> = {
  // Canvas encode in a loop; a bitmap and an offscreen canvas make it quicker.
  'image-compress': { required: [], preferred: ['createImageBitmap', 'offscreenCanvas'] },
  // Decodes (HEIC through wasm) and re-encodes; which output formats a browser
  // can actually write is probed at runtime rather than assumed.
  'image-convert': { required: [], preferred: ['createImageBitmap', 'wasm'] },
  // Decodes, redraws at the requested size and re-encodes, all on a canvas.
  'image-resize': { required: [], preferred: ['createImageBitmap', 'wasm'] },
  // Decodes, draws the chosen region and re-encodes, all on a canvas.
  'image-crop': { required: [], preferred: ['createImageBitmap', 'wasm'] },
  'screenshot-split': { required: [], preferred: ['createImageBitmap'] },
  'color-picker': { required: [], preferred: ['createImageBitmap'] },
  'batch-rename': { required: [], preferred: [] },
  'sheet-convert': { required: [], preferred: [] },
  'image-watermark': { required: [], preferred: ['createImageBitmap'] },
  'image-to-pdf': { required: [], preferred: ['createImageBitmap'] },
  // Text and pdf-lib only: no canvas, no WebAssembly, nothing to fall back from.
  'markdown-to-pdf': { required: [], preferred: [] },
  // Mermaid is plain script and SVG, so nothing is required. Share links
  // compress through CompressionStream, which every engine shipped in the same
  // release as DecompressionStream; without them the Copy link button is hidden.
  'mermaid-editor': { required: [], preferred: ['decompressionStream'] },
  // A clock, a message and a synthesised bell: nothing here can be missing
  // badly enough to stop the tool. Choosing WHICH output the bell plays to is
  // Chromium-only, and everywhere else it goes to the system default, which is
  // a real difference worth stating rather than a failure.
  'stream-timer': { required: [], preferred: ['audioOutputSelection'] },
  // Clocks are Intl, which every supported browser has. Searching every zone
  // rather than the curated cities needs Intl.supportedValuesOf.
  'world-clock': { required: [], preferred: ['timeZoneList'] },
  'screenshot-stitch': { required: [], preferred: ['createImageBitmap', 'offscreenCanvas'] },
  'pdf-compress': { required: [], preferred: ['offscreenCanvas'] },
  // ffmpeg is WebAssembly, and its core ships gzipped to fit the host's
  // per-file limit, so expanding it is a hard requirement rather than a nicety.
  'video-compress': { required: ['wasm', 'decompressionStream'], preferred: ['webCodecs'] },
  // Same engine, same gzipped core, so the same hard requirements.
  'video-trim': { required: ['wasm', 'decompressionStream'], preferred: ['webCodecs'] },
  'video-blur': { required: ['wasm', 'decompressionStream'], preferred: [] },
  'video-annotate': { required: ['wasm', 'decompressionStream'], preferred: [] },
  'video-reframe': { required: ['wasm', 'decompressionStream'], preferred: [] },
  // Stream copies through the same engine: no encode, same hard requirements.
  'video-mute': { required: ['wasm', 'decompressionStream'], preferred: [] },
  'video-extract-audio': { required: ['wasm', 'decompressionStream'], preferred: [] },
  'video-speed': { required: ['wasm', 'decompressionStream'], preferred: [] },
  'video-gif': { required: ['wasm', 'decompressionStream'], preferred: [] },
  // The browser decodes the frame; a canvas saves it. No engine, nothing to require.
  'video-frame': { required: [], preferred: [] },
  'video-split': { required: ['wasm', 'decompressionStream'], preferred: [] },
  'video-join': { required: ['wasm', 'decompressionStream'], preferred: [] },
  // qpdf is WebAssembly and its only build imports SHARED memory, so this tool
  // needs real cross-origin isolation — unlike the video tool, which has a
  // single-threaded core to fall back to. Without isolation qpdf does not fail,
  // it hangs (spike/qpdf-encrypt/FINDINGS.md), so this has to be a hard gate
  // rather than something the tool discovers once the user has picked a file.
  'pdf-password': { required: ['wasm', 'crossOriginIsolated'], preferred: [] },
  // Reading the installed font list is Chromium-only. Everywhere else the tool
  // asks for a font file instead, which works and is simply more work.
  'font-coverage': { required: [], preferred: ['localFonts'] },
  'font-style': { required: [], preferred: ['localFonts'] },
  // Decodes what the camera gave you, including iPhone HEIC through wasm.
  'passport-photo': { required: [], preferred: ['createImageBitmap'] },
  // Same decode; the cleanup itself is plain pixel arithmetic on a canvas.
  'document-scan': { required: [], preferred: ['createImageBitmap', 'wasm'] },
  // Parsing and diffing in plain JavaScript.
  'spreadsheet-compare': { required: [], preferred: [] },
  // Parsing and rewriting a sheet in plain JavaScript, through SheetJS.
  'sheet-clean': { required: [], preferred: [] },
  'metadata-remove': { required: [], preferred: [] },
  // Rasterises a PDF through pdf.js, or decodes an image, then repaints it.
  redact: { required: [], preferred: ['createImageBitmap', 'offscreenCanvas'] },
  // Reads headers and metadata; a bitmap decode is only for an image's size.
  'file-inspect': { required: [], preferred: ['createImageBitmap'] },
  'pdf-merge': { required: [], preferred: [] },
  // Copying pages is plain JavaScript through pdf-lib; nothing is rasterised.
  'pdf-split': { required: [], preferred: [] },
  // Rasterises through pdf.js, which is WebAssembly, and encodes on a canvas.
  'pdf-to-images': { required: [], preferred: ['offscreenCanvas'] },
  'random-word': { required: [], preferred: [] },
  // Input and display tests: no file ever enters them.
  'mouse-test': { required: [], preferred: [] },
  'keyboard-test': { required: [], preferred: [] },
  ruler: { required: [], preferred: [] },
  // getUserMedia is universal at the baseline; what varies is the permission,
  // which core/media/diagnose reports at the moment it is refused.
  'camera-mic-test': { required: [], preferred: [] },
};

/** What any tool needs. English-only tools declare theirs in the registry. */
export function capabilitiesFor(key: AnyToolKey): CapabilitySpec {
  if (isEnglishTool(key)) return ENGLISH_TOOLS.find((t) => t.key === key)!.capabilities;
  return TOOL_CAPABILITIES[key];
}
