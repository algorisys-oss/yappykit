/**
 * The short strings for each build guide: what goes in <head> and in a link.
 *
 * Split out from ./build-guides for one reason. `../i18n/meta` resolves the
 * metadata for EVERY route, so anything it imports lands in the bundle for
 * every page, the landing page included. Importing the guides from there put
 * seven thousand words of article text into the landing chunk and pushed it
 * from 42 KB to 56 KB gzipped, for content that page never renders.
 *
 * So the titles live here, the bodies live there, and ./build-guides imports
 * this rather than repeating it: still one source of truth for a guide's name.
 */
import type { BuildGuideTool } from '../i18n/routes';

export interface BuildGuideMeta {
  seoTitle: string;
  seoDescription: string;
  /** The page h1, and the link text on the hub. */
  title: string;
}

export const BUILD_GUIDE_META: Record<BuildGuideTool, BuildGuideMeta> = {
  'pdf-password': {
    seoTitle:
      'How We Built a PDF Password Tool for the Browser | YappyKit',
    seoDescription:
      'Building AES-256 PDF encryption client-side with qpdf compiled to WebAssembly: choosing the engine, the cross-origin isolation it forces, and bugs that hang.',
    title:
      'Building a PDF password tool that never uploads your file',
  },
  'image-compress': {
    seoTitle:
      'How We Built an Image Compressor for an Exact Size | YappyKit',
    seoDescription:
      'A browser image compressor that takes a target file size instead of a quality slider: binary search over the encoder, and how the same engine drives video.',
    title:
      'Building a compressor you give a file size, not a quality slider',
  },
  'metadata-remove': {
    seoTitle:
      'How We Built a Lossless EXIF and Metadata Remover | YappyKit',
    seoDescription:
      'Stripping EXIF, GPS, XMP and IPTC from a photo in the browser without recompressing it, by walking JPEG segments and PNG chunks byte by byte.',
    title:
      'Building a metadata remover that does not touch your pixels',
  },
  'sheet-convert': {
    seoTitle:
      'How We Built a CSV to Excel Converter in the Browser | YappyKit',
    seoDescription:
      'Converting CSV to XLSX in the browser: the byte order mark Excel needs, keeping leading zeros as text, detecting delimiters by consistency, flagging formulas.',
    title:
      'Building a CSV converter that survives contact with Excel',
  },
  'video-compress': {
    seoTitle:
      'How We Built a Video Compressor With ffmpeg.wasm | YappyKit',
    seoDescription:
      'Running ffmpeg.wasm client-side to hit an exact file size: computing bitrate instead of searching, and shipping a 30 MB engine past a 25 MB host limit.',
    title:
      'Building a video compressor that fits an exact size limit',
  },
  redact: {
    seoTitle:
      'How We Built Redaction That Destroys the Text | YappyKit',
    seoDescription:
      'Redacting a PDF or photo in the browser by burning the boxes into pixels, and why a black rectangle drawn over a PDF leaves the text in the file.',
    title:
      'Building redaction that destroys the text instead of hiding it',
  },
};
