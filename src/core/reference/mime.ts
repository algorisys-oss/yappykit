/**
 * Which MIME type goes with which file extension, and back.
 *
 * Bundled, not fetched. Types are the IANA-registered names where one exists.
 * Where the web still uses other names (application/javascript,
 * application/x-zip-compressed, image/x-icon), those are listed as `older` so a
 * lookup by them still lands on the right row and says what is current. Where
 * no type was ever registered (Python, Matroska), the row says so.
 */
import { fold, type RefEntry } from './search';

export interface MimeType {
  mime: string;
  /** Extensions, lower case, no dot. The first is the usual one. */
  exts: string[];
  description: string;
  group: string;
  /** Other names for this type still seen in the wild. */
  older?: string[];
  note?: string;
}

const UNREGISTERED = 'Not registered with IANA. This is the common unofficial name; many servers send text/plain instead.';

function t(group: string, mime: string, exts: string, description: string, extra: { older?: string[]; note?: string } = {}): MimeType {
  return { group, mime, exts: exts.split(' '), description, ...extra };
}

const WEB = 'Web';
const IMG = 'Images';
const AUD = 'Audio';
const VID = 'Video';
const FNT = 'Fonts';
const DOC = 'Documents and office';
const ARC = 'Archives and installers';
const CODE = 'Code';
const DATA = 'Data';
const MSG = 'Email, calendar and contacts';
const SEC = 'Certificates and keys';
const M3D = '3D models';

export const MIME_TYPES: readonly MimeType[] = [
  t(WEB, 'text/html', 'html htm', 'Web page'),
  t(WEB, 'text/css', 'css', 'Style sheet'),
  t(WEB, 'text/javascript', 'js mjs cjs', 'JavaScript', {
    older: ['application/javascript', 'application/x-javascript', 'application/ecmascript'],
    note: 'text/javascript is the current standard (RFC 9239, 2022). The application/ names are older and still work.',
  }),
  t(WEB, 'application/json', 'json map', 'JSON data (and JavaScript source maps)', { older: ['text/json'] }),
  t(WEB, 'application/ld+json', 'jsonld', 'JSON-LD structured data'),
  t(WEB, 'application/manifest+json', 'webmanifest', 'Web app manifest'),
  t(WEB, 'application/xml', 'xml', 'XML document', { older: ['text/xml'], note: 'text/xml is also valid and means the same.' }),
  t(WEB, 'application/xhtml+xml', 'xhtml xht', 'XHTML page'),
  t(WEB, 'application/rss+xml', 'rss', 'RSS feed', { note: 'Not formally registered, but what every feed reader expects.' }),
  t(WEB, 'application/atom+xml', 'atom', 'Atom feed'),
  t(WEB, 'application/wasm', 'wasm', 'WebAssembly module', {
    note: 'Must be served with this exact type, or WebAssembly.instantiateStreaming refuses it.',
  }),
  t(WEB, 'image/svg+xml', 'svg svgz', 'SVG vector image', { note: '.svgz is the same type, gzipped, sent with Content-Encoding: gzip.' }),
  t(WEB, 'text/vtt', 'vtt', 'WebVTT subtitles for HTML video'),

  t(IMG, 'image/jpeg', 'jpg jpeg jpe jfif', 'JPEG photo', {
    older: ['image/jpg', 'image/pjpeg'],
    note: 'image/jpg is a common mistake: it was never a real type. Use image/jpeg.',
  }),
  t(IMG, 'image/png', 'png', 'PNG image', { older: ['image/x-png'] }),
  t(IMG, 'image/apng', 'apng', 'Animated PNG'),
  t(IMG, 'image/gif', 'gif', 'GIF image or animation'),
  t(IMG, 'image/webp', 'webp', 'WebP image'),
  t(IMG, 'image/avif', 'avif', 'AVIF image'),
  t(IMG, 'image/heic', 'heic', 'HEIC photo, the iPhone default'),
  t(IMG, 'image/heif', 'heif hif', 'HEIF image'),
  t(IMG, 'image/jxl', 'jxl', 'JPEG XL image'),
  t(IMG, 'image/bmp', 'bmp dib', 'Windows bitmap', { older: ['image/x-ms-bmp', 'image/x-bmp'] }),
  t(IMG, 'image/tiff', 'tif tiff', 'TIFF image'),
  t(IMG, 'image/vnd.microsoft.icon', 'ico cur', 'Windows icon or favicon', {
    older: ['image/x-icon'],
    note: 'image/vnd.microsoft.icon is the registered name; image/x-icon is what most servers send. Browsers accept both.',
  }),
  t(IMG, 'image/vnd.adobe.photoshop', 'psd', 'Photoshop document'),
  t(IMG, 'image/x-adobe-dng', 'dng', 'Adobe DNG raw photo', { note: 'Not registered; camera raw formats have no official types.' }),

  t(AUD, 'audio/mpeg', 'mp3 mpga', 'MP3 audio', { older: ['audio/mp3'] }),
  t(AUD, 'audio/mp4', 'm4a', 'AAC or ALAC audio in an MP4 file', { older: ['audio/x-m4a'] }),
  t(AUD, 'audio/aac', 'aac', 'Raw AAC audio'),
  t(AUD, 'audio/ogg', 'ogg oga opus', 'Ogg audio (Vorbis or Opus)', {
    note: '.ogg is usually audio, but an Ogg file can hold video; video/ogg is used for .ogv.',
  }),
  t(AUD, 'audio/wav', 'wav', 'WAV audio', {
    older: ['audio/x-wav', 'audio/wave', 'audio/vnd.wave'],
    note: 'audio/vnd.wave is the registered name; browsers send and expect audio/wav.',
  }),
  t(AUD, 'audio/flac', 'flac', 'FLAC lossless audio', { older: ['audio/x-flac'] }),
  t(AUD, 'audio/webm', 'weba', 'WebM audio'),
  t(AUD, 'audio/midi', 'mid midi', 'MIDI music', { older: ['audio/x-midi'] }),
  t(AUD, 'audio/aiff', 'aif aiff aifc', 'AIFF audio', { older: ['audio/x-aiff'] }),
  t(AUD, 'audio/amr', 'amr', 'AMR voice recording'),
  t(AUD, 'audio/x-ms-wma', 'wma', 'Windows Media audio'),
  t(AUD, 'audio/x-mpegurl', 'm3u', 'MP3 playlist', { older: ['audio/mpegurl'] }),

  t(VID, 'video/mp4', 'mp4', 'MP4 video'),
  t(VID, 'video/x-m4v', 'm4v', 'Apple MP4 video'),
  t(VID, 'video/webm', 'webm', 'WebM video'),
  t(VID, 'video/quicktime', 'mov qt', 'QuickTime video'),
  t(VID, 'video/x-msvideo', 'avi', 'AVI video'),
  t(VID, 'video/x-matroska', 'mkv', 'Matroska video', { note: 'Not registered; video/x-matroska is the name everyone uses.' }),
  t(VID, 'video/mpeg', 'mpeg mpg', 'MPEG-1 or MPEG-2 video'),
  t(VID, 'video/mp2t', 'ts m2ts', 'MPEG transport stream (HLS segments)', {
    note: 'TypeScript also uses .ts. TypeScript has no registered type, so a .ts in a code project is usually served as text/plain, or as text/javascript once a dev server has compiled it.',
  }),
  t(VID, 'video/3gpp', '3gp', '3GPP phone video'),
  t(VID, 'video/3gpp2', '3g2', '3GPP2 phone video'),
  t(VID, 'video/ogg', 'ogv', 'Ogg video'),
  t(VID, 'video/x-flv', 'flv', 'Flash video'),
  t(VID, 'video/x-ms-wmv', 'wmv', 'Windows Media video'),
  t(VID, 'application/vnd.apple.mpegurl', 'm3u8', 'HLS streaming playlist', { older: ['application/x-mpegurl'] }),
  t(VID, 'application/dash+xml', 'mpd', 'MPEG-DASH streaming manifest'),
  t(VID, 'application/x-subrip', 'srt', 'SubRip subtitles', { note: 'Not registered; browsers only play subtitles as WebVTT (.vtt).' }),

  t(FNT, 'font/woff2', 'woff2', 'WOFF2 web font'),
  t(FNT, 'font/woff', 'woff', 'WOFF web font', { older: ['application/font-woff'] }),
  t(FNT, 'font/ttf', 'ttf', 'TrueType font', { older: ['application/x-font-ttf', 'application/font-sfnt'] }),
  t(FNT, 'font/otf', 'otf', 'OpenType font', { older: ['application/x-font-otf'] }),
  t(FNT, 'font/collection', 'ttc otc', 'Font collection'),
  t(FNT, 'application/vnd.ms-fontobject', 'eot', 'Embedded OpenType font (old Internet Explorer)'),

  t(DOC, 'application/pdf', 'pdf', 'PDF document'),
  t(DOC, 'text/plain', 'txt text log', 'Plain text'),
  t(DOC, 'text/markdown', 'md markdown', 'Markdown text'),
  t(DOC, 'application/rtf', 'rtf', 'Rich Text Format', { older: ['text/rtf'] }),
  t(DOC, 'application/msword', 'doc dot', 'Word document (97 to 2003)'),
  t(DOC, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'docx', 'Word document'),
  t(DOC, 'application/vnd.ms-excel', 'xls xlt', 'Excel workbook (97 to 2003)'),
  t(DOC, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'xlsx', 'Excel workbook'),
  t(DOC, 'application/vnd.ms-excel.sheet.macroenabled.12', 'xlsm', 'Excel workbook with macros'),
  t(DOC, 'application/vnd.ms-powerpoint', 'ppt pps', 'PowerPoint deck (97 to 2003)'),
  t(DOC, 'application/vnd.openxmlformats-officedocument.presentationml.presentation', 'pptx', 'PowerPoint deck'),
  t(DOC, 'application/vnd.oasis.opendocument.text', 'odt', 'OpenDocument text (LibreOffice Writer)'),
  t(DOC, 'application/vnd.oasis.opendocument.spreadsheet', 'ods', 'OpenDocument spreadsheet (LibreOffice Calc)'),
  t(DOC, 'application/vnd.oasis.opendocument.presentation', 'odp', 'OpenDocument presentation (LibreOffice Impress)'),
  t(DOC, 'application/vnd.oasis.opendocument.graphics', 'odg', 'OpenDocument drawing'),
  t(DOC, 'application/vnd.apple.pages', 'pages', 'Apple Pages document'),
  t(DOC, 'application/vnd.apple.numbers', 'numbers', 'Apple Numbers spreadsheet'),
  t(DOC, 'application/vnd.apple.keynote', 'key', 'Apple Keynote deck'),
  t(DOC, 'application/epub+zip', 'epub', 'EPUB e-book'),
  t(DOC, 'application/x-mobipocket-ebook', 'mobi', 'Kindle (Mobipocket) e-book'),
  t(DOC, 'application/vnd.amazon.ebook', 'azw', 'Kindle e-book'),
  t(DOC, 'application/postscript', 'ps eps ai', 'PostScript, EPS or Illustrator file'),
  t(DOC, 'application/x-tex', 'tex', 'LaTeX source'),
  t(DOC, 'application/vnd.visio', 'vsd', 'Visio drawing (2003 to 2010)'),

  t(ARC, 'application/zip', 'zip', 'ZIP archive', {
    older: ['application/x-zip-compressed', 'application/x-zip'],
    note: 'Browsers on Windows often report a chosen .zip as application/x-zip-compressed, so an upload check should accept both.',
  }),
  t(ARC, 'application/gzip', 'gz tgz', 'gzip-compressed file', { older: ['application/x-gzip'] }),
  t(ARC, 'application/x-tar', 'tar', 'tar archive (uncompressed)'),
  t(ARC, 'application/x-bzip2', 'bz2 tbz2', 'bzip2-compressed file'),
  t(ARC, 'application/x-xz', 'xz txz', 'xz-compressed file'),
  t(ARC, 'application/zstd', 'zst', 'Zstandard-compressed file'),
  t(ARC, 'application/x-7z-compressed', '7z', '7-Zip archive'),
  t(ARC, 'application/vnd.rar', 'rar', 'RAR archive', { older: ['application/x-rar-compressed'] }),
  t(ARC, 'application/java-archive', 'jar', 'Java archive'),
  t(ARC, 'application/vnd.android.package-archive', 'apk', 'Android app'),
  t(ARC, 'application/x-apple-diskimage', 'dmg', 'macOS disk image'),
  t(ARC, 'application/x-iso9660-image', 'iso', 'CD or DVD disk image'),
  t(ARC, 'application/vnd.debian.binary-package', 'deb', 'Debian or Ubuntu package'),
  t(ARC, 'application/x-rpm', 'rpm', 'Red Hat or Fedora package'),
  t(ARC, 'application/vnd.microsoft.portable-executable', 'exe dll', 'Windows program or library', {
    older: ['application/x-msdownload'],
  }),
  t(ARC, 'application/x-msi', 'msi', 'Windows installer'),
  t(ARC, 'application/x-bittorrent', 'torrent', 'BitTorrent file'),
  t(ARC, 'application/octet-stream', 'bin', 'Unknown binary data', {
    note: 'The safe default for any file whose type is not known. Browsers download it rather than try to open it.',
  }),

  t(CODE, 'text/x-python', 'py', 'Python source', { older: ['text/x-script.python'], note: UNREGISTERED }),
  t(CODE, 'text/x-c', 'c h', 'C source or header', { note: UNREGISTERED }),
  t(CODE, 'text/x-c++src', 'cpp cc cxx hpp', 'C++ source', { note: UNREGISTERED }),
  t(CODE, 'text/x-java-source', 'java', 'Java source', { note: UNREGISTERED }),
  t(CODE, 'text/x-go', 'go', 'Go source', { note: UNREGISTERED }),
  t(CODE, 'text/x-rust', 'rs', 'Rust source', { note: UNREGISTERED }),
  t(CODE, 'text/x-ruby', 'rb', 'Ruby source', { older: ['application/x-ruby'], note: UNREGISTERED }),
  t(CODE, 'application/x-httpd-php', 'php', 'PHP source', {
    note: 'Not registered. A server sends this to its PHP handler; a browser should never receive raw PHP.',
  }),
  t(CODE, 'application/x-sh', 'sh bash', 'Shell script'),
  t(CODE, 'application/sql', 'sql', 'SQL script'),
  t(CODE, 'application/x-ipynb+json', 'ipynb', 'Jupyter notebook', { note: 'Not registered; the name Jupyter itself uses.' }),

  t(DATA, 'text/csv', 'csv', 'Comma-separated values'),
  t(DATA, 'text/tab-separated-values', 'tsv tab', 'Tab-separated values'),
  t(DATA, 'application/yaml', 'yaml yml', 'YAML data', {
    older: ['application/x-yaml', 'text/yaml', 'text/x-yaml'],
    note: 'application/yaml was registered in 2024 (RFC 9512). The older names are still common.',
  }),
  t(DATA, 'application/x-ndjson', 'ndjson jsonl', 'Newline-delimited JSON', { note: 'Not registered; also sent as application/jsonl.' }),
  t(DATA, 'application/geo+json', 'geojson', 'GeoJSON map data'),
  t(DATA, 'application/vnd.google-earth.kml+xml', 'kml', 'Google Earth placemarks'),
  t(DATA, 'application/vnd.google-earth.kmz', 'kmz', 'Zipped Google Earth placemarks'),
  t(DATA, 'application/gpx+xml', 'gpx', 'GPS track', { note: 'Not registered, but what mapping apps use.' }),
  t(DATA, 'application/vnd.sqlite3', 'sqlite sqlite3 db', 'SQLite database', { older: ['application/x-sqlite3'] }),

  t(MSG, 'message/rfc822', 'eml mht', 'Saved email message'),
  t(MSG, 'application/vnd.ms-outlook', 'msg', 'Outlook email message'),
  t(MSG, 'text/calendar', 'ics ifb', 'Calendar event (iCalendar)'),
  t(MSG, 'text/vcard', 'vcf vcard', 'Contact card (vCard)', { older: ['text/x-vcard'] }),

  t(SEC, 'application/x-pem-file', 'pem', 'PEM certificate or key', { note: 'Not registered. PEM is a text wrapper for many kinds of key and certificate.' }),
  t(SEC, 'application/x-x509-ca-cert', 'crt cer der', 'X.509 certificate', { older: ['application/pkix-cert'] }),
  t(SEC, 'application/x-pkcs12', 'p12 pfx', 'PKCS #12 certificate bundle with private key'),
  t(SEC, 'application/pgp-signature', 'sig', 'PGP signature'),

  t(M3D, 'model/gltf+json', 'gltf', 'glTF 3D scene'),
  t(M3D, 'model/gltf-binary', 'glb', 'Binary glTF 3D scene'),
  t(M3D, 'model/stl', 'stl', 'STL 3D printing model', { older: ['application/sla'] }),
  t(M3D, 'model/obj', 'obj', 'Wavefront OBJ model'),
  t(M3D, 'model/vnd.usdz+zip', 'usdz', 'USDZ model for Apple AR Quick Look'),
];

/** Extensions made of two, read as one. */
const COMPOUND: Record<string, { ext: string; note: string }> = {
  'tar.gz': { ext: 'gz', note: 'A .tar.gz is a tar archive compressed with gzip, so it is served as gzip.' },
  'tar.bz2': { ext: 'bz2', note: 'A .tar.bz2 is a tar archive compressed with bzip2, so it is served as bzip2.' },
  'tar.xz': { ext: 'xz', note: 'A .tar.xz is a tar archive compressed with xz, so it is served as xz.' },
  'tar.zst': { ext: 'zst', note: 'A .tar.zst is a tar archive compressed with Zstandard, so it is served as Zstandard.' },
};

export interface MimeMatch {
  type: MimeType;
  /** Something the person should know about this match. */
  note?: string;
}

/** A file name, a path, an extension with or without its dot, or a MIME type. */
export function lookupMime(query: string): MimeMatch {
  const q = query.trim().toLowerCase();
  if (q === '') throw new Error('Type a file name, an extension such as .webp, or a MIME type such as image/webp.');

  // Only the registered top-level types, so a relative path such as photos/cat.jpg is read as a file name.
  if (/^(application|audio|font|image|message|model|multipart|text|video)\/[^\s/\\]+$/.test(q.split(';')[0]!.trim())) {
    const mime = q.split(';')[0]!.trim();
    const exact = MIME_TYPES.find((t) => t.mime === mime);
    if (exact) return { type: exact, note: exact.note };
    const old = MIME_TYPES.find((t) => t.older?.includes(mime));
    if (old) return { type: old, note: `${mime} is an older or unofficial name. The current one is ${old.mime}.` };
    throw new Error(`"${mime}" is not in this table. Check the spelling, or search the full list below.`);
  }

  const name = q.split(/[\\/]/).pop()!;
  const parts = name.split('.');
  const compound = parts.length >= 3 ? COMPOUND[parts.slice(-2).join('.')] : undefined;
  const ext = compound?.ext ?? parts[parts.length - 1]!;
  const type = MIME_TYPES.find((t) => t.exts.includes(ext));
  if (!type) {
    throw new Error(
      `No type is listed for ".${ext}". Servers usually send files they do not recognise as application/octet-stream, which browsers download rather than open.`,
    );
  }
  return { type, note: compound?.note ?? type.note };
}

/** The table as reference entries, for the searchable list. */
export function mimeEntries(): RefEntry[] {
  return MIME_TYPES.map((t) => ({
    id: t.mime,
    code: t.mime,
    title: t.description,
    group: t.group,
    text: t.note,
    details: [
      { label: 'Extensions', value: t.exts.map((e) => `.${e}`).join(' '), mono: true },
      ...(t.older ? [{ label: 'Also seen as', value: t.older.join(', '), mono: true }] : []),
    ],
    keywords: fold(t.exts.join(' ')),
  }));
}
