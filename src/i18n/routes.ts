/**
 * The route table — every page, with its slug in every locale.
 *
 * This is the single source of truth for the Solid router, the language
 * switcher, the hreflang alternates and the generated sitemap. Adding a page or
 * a locale means editing this table and nothing else.
 *
 * SLUG POLICY: translated, keyword-bearing slugs for the Latin-script locales,
 * because the keyword in the URL is a real signal for the exact-intent long-tail
 * queries we target (docs/06). Russian is transliterated rather than Cyrillic —
 * a percent-encoded URL is hostile to share and copy. Japanese and Arabic keep
 * the English slug, which is what the established tool sites do and what their
 * users expect to see in an address bar.
 */
import { LOCALES, DEFAULT_LOCALE, type Locale, type LocaleCode, splitLocale } from './locales';
import { ENGLISH_TOOLS, type EnglishToolKey } from '../catalogue/registry';

export type { EnglishToolKey };

export const TOOL_KEYS = [
  'image-compress',
  'metadata-remove',
  'spreadsheet-compare',
  'video-compress',
  'video-trim',
  'video-blur',
  'video-annotate',
  'video-reframe',
  'video-mute',
  'video-extract-audio',
  'video-speed',
  'video-gif',
  'video-frame',
  'video-split',
  'video-join',
  'passport-photo',
  'document-scan',
  'mouse-test',
  'keyboard-test',
  'ruler',
  'pdf-compress',
  'camera-mic-test',
  'random-word',
  'pdf-merge',
  'screenshot-stitch',
  'screenshot-split',
  'color-picker',
  'batch-rename',
  'sheet-convert',
  'font-coverage',
  'font-style',
  'image-to-pdf',
  'image-watermark',
  'file-inspect',
  'image-convert',
  'pdf-split',
  'pdf-to-images',
  'redact',
  'sheet-clean',
  'image-resize',
  'image-crop',
  'pdf-password',
  'markdown-to-pdf',
  'mermaid-editor',
  'stream-timer',
  'world-clock',
] as const;

export type ToolKey = (typeof TOOL_KEYS)[number];

/**
 * What kind of job each tool does, for the filter on the landing page.
 *
 * Structural rather than editorial: the labels translate, the grouping does
 * not. Every tool must appear exactly once, which routes.test.ts enforces, so
 * adding a tool without categorising it fails the build rather than quietly
 * dropping it out of every filter.
 */
/**
 * The thirteen spaces on the home page's board, in track order (docs/DESIGN.md).
 * A category with no tools in a locale has no hub there and no space on its
 * board: see `categoryHasTools`.
 */
export const CATEGORIES = [
  'image',
  'pdf',
  'video',
  'data',
  'developer',
  'text',
  'design',
  'files',
  'utilities',
  'business',
  'social',
  'security',
  'device',
] as const;

export type Category = (typeof CATEGORIES)[number];

export const TOOL_CATEGORY: Record<ToolKey, Category> = {
  'image-compress': 'image',
  'image-convert': 'image',
  'image-resize': 'image',
  'image-crop': 'image',
  'image-watermark': 'image',
  'metadata-remove': 'security',
  'passport-photo': 'image',
  'screenshot-stitch': 'image',
  'screenshot-split': 'image',
  'color-picker': 'design',
  'batch-rename': 'files',
  'sheet-convert': 'data',
  'pdf-password': 'pdf',
  'image-to-pdf': 'pdf',
  'pdf-compress': 'pdf',
  'pdf-merge': 'pdf',
  'pdf-split': 'pdf',
  'pdf-to-images': 'pdf',
  redact: 'pdf',
  'document-scan': 'pdf',
  'markdown-to-pdf': 'pdf',
  'video-compress': 'video',
  'video-trim': 'video',
  'video-blur': 'video',
  'video-annotate': 'video',
  'video-reframe': 'video',
  'video-mute': 'video',
  'video-extract-audio': 'video',
  'video-speed': 'video',
  'video-gif': 'video',
  'video-frame': 'video',
  'video-split': 'video',
  'video-join': 'video',
  'spreadsheet-compare': 'data',
  'sheet-clean': 'data',
  'file-inspect': 'files',
  'font-coverage': 'design',
  'font-style': 'design',
  'random-word': 'text',
  'mermaid-editor': 'developer',
  'mouse-test': 'device',
  'keyboard-test': 'device',
  'camera-mic-test': 'device',
  ruler: 'device',
  'stream-timer': 'utilities',
  'world-clock': 'utilities',
};

export function toolsInCategory(category: Category): ToolKey[] {
  return TOOL_KEYS.filter((k) => TOOL_CATEGORY[k] === category);
}

/**
 * The second kind of tool: English only, with its strings kept beside it rather
 * than in the locale bundles (see ../catalogue/registry and docs/14). Served at
 * one English URL, like the privacy policy, and listed only on English pages.
 */
export const ENGLISH_TOOL_KEYS: readonly EnglishToolKey[] = ENGLISH_TOOLS.map((t) => t.key);

/** Any tool, translated or English-only. */
export type AnyToolKey = ToolKey | EnglishToolKey;

export function isEnglishTool(key: string): key is EnglishToolKey {
  return (ENGLISH_TOOL_KEYS as readonly string[]).includes(key);
}

export function isTool(key: string): key is AnyToolKey {
  return (TOOL_KEYS as readonly string[]).includes(key) || isEnglishTool(key);
}

export function toolCategory(key: AnyToolKey): Category {
  return isEnglishTool(key) ? ENGLISH_TOOLS.find((t) => t.key === key)!.category : TOOL_CATEGORY[key];
}

/**
 * The tools a page in `locale` lists, optionally in one category: every
 * translated tool, then the English-only ones on English pages. A Spanish page
 * never lists a tool it cannot show in Spanish.
 */
export function toolsFor(locale: LocaleCode, category?: Category): AnyToolKey[] {
  const keys: AnyToolKey[] = [...TOOL_KEYS, ...(locale === DEFAULT_LOCALE ? ENGLISH_TOOL_KEYS : [])];
  return category ? keys.filter((k) => toolCategory(k) === category) : keys;
}

/** The route key for a category's hub page, e.g. `category/image`. */
export type CategoryKey = `category/${Category}`;

/**
 * Whether a category has anything to show in a locale. An empty hub would be a
 * thin page and an empty board space a dead end, so neither is built.
 */
export function categoryHasTools(category: Category, locale: LocaleCode): boolean {
  return toolsFor(locale, category).length > 0;
}

/** The categories a page in `locale` shows, in board order. */
export function categoriesFor(locale: LocaleCode): Category[] {
  return CATEGORIES.filter((c) => categoryHasTools(c, locale));
}

export function categoryRouteKey(category: Category): CategoryKey {
  return `category/${category}`;
}

/** The category a route key belongs to, or null when it is not a hub page. */
export function categoryFor(key: RouteKey): Category | null {
  if (!key.startsWith('category/')) return null;
  return key.slice('category/'.length) as Category;
}

/**
 * Tools that have a build guide written: a step-by-step account of how the tool
 * was actually made, for the technical reader. English only, and deliberately a
 * separate page rather than more text on the tool itself, so that someone who
 * just wants to drop a file in is not scrolled past a tutorial to reach it.
 *
 * This list, not the content module, is the source of truth for which pages
 * exist. `BUILD_GUIDES` in ../content/build-guides is typed against it, so a
 * name here with no guide written fails the typecheck rather than publishing an
 * empty page, and a guide written for a tool not listed here is unreachable and
 * equally caught. Add a tool to both, in the same commit.
 */
export const BUILD_GUIDE_TOOLS = [
  'pdf-password',
  'image-compress',
  'metadata-remove',
  'sheet-convert',
  'video-compress',
  'redact',
] as const satisfies readonly ToolKey[];

export type BuildGuideTool = (typeof BUILD_GUIDE_TOOLS)[number];

/** The route key for a tool's build guide, e.g. `build/pdf-password`. */
export type BuildKey = `build/${BuildGuideTool}`;
export type RouteKey =
  | ToolKey
  | EnglishToolKey
  | BuildKey
  | CategoryKey
  | 'home'
  | 'about'
  | 'privacy'
  | 'terms'
  | 'contact'
  | 'how-it-works'
  | 'build';

export interface RouteDef {
  /**
   * Slug per locale. `en` is required; a missing locale falls back to it.
   * The home route uses '' — it is the locale root.
   */
  slugs: { en: string } & Partial<Record<LocaleCode, string>>;
  /**
   * Whether this page exists per locale. The Privacy Policy is deliberately
   * English-only and served at one URL: a machine-translated legal document is
   * a liability, not an asset, and duplicating it across 12 locales would be
   * both. It therefore emits no hreflang alternates.
   */
  localized: boolean;
}

const STATIC_ROUTES: Record<Exclude<RouteKey, BuildKey | CategoryKey | EnglishToolKey>, RouteDef> = {
  home: {
    localized: true,
    slugs: { en: '' },
  },
  'image-compress': {
    localized: true,
    slugs: {
      en: 'compress-image-to-size',
      es: 'comprimir-imagen-a-un-tamano',
      'pt-BR': 'comprimir-imagem-para-tamanho',
      id: 'kompres-gambar-ke-ukuran',
      fr: 'compresser-une-image-a-une-taille',
      de: 'bild-auf-groesse-komprimieren',
      ru: 'szhat-izobrazhenie-do-razmera',
      tr: 'resmi-boyuta-sikistir',
      vi: 'nen-anh-theo-kich-thuoc',
      it: 'comprimere-immagine-a-dimensione',
    },
  },
  'mermaid-editor': {
    localized: true,
    slugs: {
      en: 'mermaid-editor',
      es: 'editor-de-mermaid',
      'pt-BR': 'editor-de-mermaid',
      id: 'editor-mermaid',
      fr: 'editeur-mermaid',
      de: 'mermaid-editor',
      ru: 'redaktor-mermaid',
      tr: 'mermaid-duzenleyici',
      vi: 'trinh-soan-thao-mermaid',
      it: 'editor-mermaid',
    },
  },
  'markdown-to-pdf': {
    localized: true,
    slugs: {
      en: 'markdown-to-pdf',
      es: 'markdown-a-pdf',
      'pt-BR': 'markdown-para-pdf',
      id: 'markdown-ke-pdf',
      fr: 'markdown-en-pdf',
      de: 'markdown-in-pdf',
      ru: 'markdown-v-pdf',
      tr: 'markdown-pdf-donustur',
      vi: 'markdown-sang-pdf',
      it: 'markdown-in-pdf',
    },
  },
  'metadata-remove': {
    localized: true,
    slugs: {
      en: 'remove-image-metadata',
      es: 'eliminar-metadatos-de-fotos',
      'pt-BR': 'remover-metadados-de-imagem',
      id: 'hapus-metadata-foto',
      fr: 'supprimer-les-metadonnees-photo',
      de: 'bild-metadaten-entfernen',
      ru: 'udalit-metadannye-foto',
      tr: 'fotograf-meta-verisini-kaldir',
      vi: 'xoa-metadata-anh',
      it: 'rimuovere-metadati-immagine',
    },
  },
  'spreadsheet-compare': {
    localized: true,
    slugs: {
      en: 'compare-spreadsheets',
      es: 'comparar-hojas-de-calculo',
      'pt-BR': 'comparar-planilhas',
      id: 'bandingkan-spreadsheet',
      fr: 'comparer-des-feuilles-de-calcul',
      de: 'tabellen-vergleichen',
      ru: 'sravnit-tablitsy',
      tr: 'elektronik-tablolari-karsilastir',
      vi: 'so-sanh-bang-tinh',
      it: 'confrontare-fogli-di-calcolo',
    },
  },
  'video-compress': {
    localized: true,
    slugs: {
      en: 'compress-video-to-size',
      es: 'comprimir-video-a-un-tamano',
      'pt-BR': 'comprimir-video-para-tamanho',
      id: 'kompres-video-ke-ukuran',
      fr: 'compresser-une-video-a-une-taille',
      de: 'video-auf-groesse-komprimieren',
      ru: 'szhat-video-do-razmera',
      tr: 'videoyu-boyuta-sikistir',
      vi: 'nen-video-theo-kich-thuoc',
      it: 'comprimere-video-a-dimensione',
    },
  },
  'video-trim': {
    localized: true,
    slugs: {
      en: 'trim-a-video',
      es: 'recortar-un-video',
      'pt-BR': 'cortar-um-video',
      id: 'potong-video',
      fr: 'couper-une-video',
      de: 'video-zuschneiden',
      ru: 'obrezat-video',
      tr: 'video-kirp',
      vi: 'cat-video',
      it: 'tagliare-un-video',
    },
  },
  'video-mute': {
    localized: true,
    slugs: {
      en: 'mute-a-video',
      es: 'quitar-el-sonido-de-un-video',
      'pt-BR': 'tirar-o-som-de-um-video',
      id: 'hapus-suara-video',
      fr: 'couper-le-son-dune-video',
      de: 'ton-aus-video-entfernen',
      ru: 'ubrat-zvuk-iz-video',
      tr: 'videonun-sesini-kaldir',
      vi: 'tat-tieng-video',
      it: 'togliere-audio-da-un-video',
    },
  },
  'video-extract-audio': {
    localized: true,
    slugs: {
      en: 'extract-audio-from-video',
      es: 'extraer-audio-de-un-video',
      'pt-BR': 'extrair-audio-de-video',
      id: 'ambil-audio-dari-video',
      fr: 'extraire-le-son-dune-video',
      de: 'audio-aus-video-extrahieren',
      ru: 'izvlech-zvuk-iz-video',
      tr: 'videodan-ses-cikar',
      vi: 'tach-am-thanh-tu-video',
      it: 'estrarre-audio-da-video',
    },
  },
  'video-split': {
    localized: true,
    slugs: {
      en: 'split-a-video',
      es: 'dividir-un-video',
      'pt-BR': 'dividir-um-video',
      id: 'bagi-video',
      fr: 'decouper-une-video',
      de: 'video-teilen',
      ru: 'razdelit-video',
      tr: 'videoyu-bol',
      vi: 'chia-nho-video',
      it: 'dividere-un-video',
    },
  },
  'video-join': {
    localized: true,
    slugs: {
      en: 'join-videos',
      es: 'unir-videos',
      'pt-BR': 'juntar-videos',
      id: 'gabung-video',
      fr: 'fusionner-des-videos',
      de: 'videos-zusammenfuegen',
      ru: 'obedinit-video',
      tr: 'videolari-birlestir',
      vi: 'ghep-video',
      it: 'unire-video',
    },
  },
  'video-frame': {
    localized: true,
    slugs: {
      en: 'save-a-frame-from-a-video',
      es: 'extraer-un-fotograma-de-un-video',
      'pt-BR': 'extrair-quadro-de-video',
      id: 'ambil-frame-dari-video',
      fr: 'extraire-une-image-dune-video',
      de: 'standbild-aus-video-speichern',
      ru: 'sokhranit-kadr-iz-video',
      tr: 'videodan-kare-kaydet',
      vi: 'luu-khung-hinh-tu-video',
      it: 'salvare-un-fotogramma-da-un-video',
    },
  },
  'video-gif': {
    localized: true,
    slugs: {
      en: 'video-to-gif',
      es: 'convertir-video-a-gif',
      'pt-BR': 'converter-video-em-gif',
      id: 'ubah-video-ke-gif',
      fr: 'convertir-une-video-en-gif',
      de: 'video-in-gif-umwandeln',
      ru: 'video-v-gif',
      tr: 'videoyu-gife-donustur',
      vi: 'chuyen-video-sang-gif',
      it: 'convertire-video-in-gif',
    },
  },
  'video-speed': {
    localized: true,
    slugs: {
      en: 'speed-up-a-video',
      es: 'acelerar-un-video',
      'pt-BR': 'acelerar-um-video',
      id: 'percepat-video',
      fr: 'accelerer-une-video',
      de: 'video-beschleunigen',
      ru: 'uskorit-video',
      tr: 'videoyu-hizlandir',
      vi: 'tang-toc-video',
      it: 'velocizzare-un-video',
    },
  },
  'video-reframe': {
    localized: true,
    slugs: {
      en: 'resize-video-for-reels-and-tiktok',
      es: 'cambiar-tamano-de-video-para-reels-y-tiktok',
      'pt-BR': 'redimensionar-video-para-reels-e-tiktok',
      id: 'ubah-ukuran-video-untuk-reels-dan-tiktok',
      fr: 'redimensionner-une-video-pour-reels-et-tiktok',
      de: 'video-fuer-reels-und-tiktok-anpassen',
      ru: 'izmenit-format-video-dlya-reels-i-tiktok',
      tr: 'videoyu-reels-ve-tiktok-icin-boyutlandir',
      vi: 'doi-kich-thuoc-video-cho-reels-va-tiktok',
      it: 'ridimensionare-video-per-reels-e-tiktok',
    },
  },
  'video-annotate': {
    localized: true,
    slugs: {
      en: 'add-text-and-arrows-to-a-video',
      es: 'anadir-texto-y-flechas-a-un-video',
      'pt-BR': 'adicionar-texto-e-setas-a-um-video',
      id: 'tambah-teks-dan-panah-ke-video',
      fr: 'ajouter-du-texte-et-des-fleches-a-une-video',
      de: 'text-und-pfeile-zu-einem-video-hinzufuegen',
      ru: 'dobavit-tekst-i-strelki-na-video',
      tr: 'videoya-yazi-ve-ok-ekle',
      vi: 'them-chu-va-mui-ten-vao-video',
      it: 'aggiungere-testo-e-frecce-a-un-video',
    },
  },
  'video-blur': {
    localized: true,
    slugs: {
      en: 'blur-a-face-in-a-video',
      es: 'difuminar-una-cara-en-un-video',
      'pt-BR': 'desfocar-rosto-em-video',
      id: 'blur-wajah-di-video',
      fr: 'flouter-un-visage-dans-une-video',
      de: 'gesicht-im-video-unscharf-machen',
      ru: 'razmyt-lico-na-video',
      tr: 'videoda-yuz-bulaniklastir',
      vi: 'lam-mo-khuon-mat-trong-video',
      it: 'sfocare-un-volto-in-un-video',
    },
  },
  'passport-photo': {
    localized: true,
    slugs: {
      en: 'passport-photo',
      es: 'foto-de-pasaporte',
      'pt-BR': 'foto-de-passaporte',
      id: 'pas-foto',
      fr: 'photo-d-identite',
      de: 'passfoto',
      ru: 'foto-na-pasport',
      tr: 'vesikalik-fotograf',
      vi: 'anh-the-ho-chieu',
      it: 'foto-tessera',
    },
  },
  'document-scan': {
    localized: true,
    slugs: {
      en: 'scan-document',
      es: 'escanear-documento',
      'pt-BR': 'digitalizar-documento',
      id: 'pindai-dokumen',
      fr: 'scanner-un-document',
      de: 'dokument-scannen',
      ru: 'skanirovat-dokument',
      tr: 'belge-tara',
      vi: 'quet-tai-lieu',
      it: 'scansionare-documento',
    },
  },
  'mouse-test': {
    localized: true,
    slugs: {
      en: 'mouse-test',
      es: 'test-de-raton',
      'pt-BR': 'teste-de-mouse',
      id: 'tes-mouse',
      fr: 'test-de-souris',
      de: 'maus-test',
      ru: 'test-myshi',
      tr: 'fare-testi',
      vi: 'kiem-tra-chuot',
      it: 'test-del-mouse',
    },
  },
  'keyboard-test': {
    localized: true,
    slugs: {
      en: 'keyboard-test',
      es: 'test-de-teclado',
      'pt-BR': 'teste-de-teclado',
      id: 'tes-keyboard',
      fr: 'test-de-clavier',
      de: 'tastatur-test',
      ru: 'test-klaviatury',
      tr: 'klavye-testi',
      vi: 'kiem-tra-ban-phim',
      it: 'test-tastiera',
    },
  },
  'world-clock': {
    localized: true,
    slugs: {
      en: 'world-clock',
      es: 'reloj-mundial',
      'pt-BR': 'relogio-mundial',
      id: 'jam-dunia',
      fr: 'horloge-mondiale',
      de: 'weltuhr',
      ru: 'mirovye-chasy',
      tr: 'dunya-saati',
      vi: 'dong-ho-the-gioi',
      it: 'orologio-mondiale',
    },
  },
  'stream-timer': {
    localized: true,
    slugs: {
      en: 'stream-countdown-timer',
      es: 'cuenta-atras-para-directos',
      'pt-BR': 'cronometro-para-lives',
      id: 'timer-mundur-streaming',
      fr: 'compte-a-rebours-pour-stream',
      de: 'countdown-timer-fuer-streams',
      ru: 'tajmer-dlya-strima',
      tr: 'yayin-icin-geri-sayim',
      vi: 'dem-nguoc-cho-livestream',
      it: 'conto-alla-rovescia-per-dirette',
    },
  },
  ruler: {
    localized: true,
    slugs: {
      en: 'online-ruler',
      es: 'regla-online',
      'pt-BR': 'regua-online',
      id: 'penggaris-online',
      fr: 'regle-en-ligne',
      de: 'lineal-online',
      ru: 'linejka-onlajn',
      tr: 'online-cetvel',
      vi: 'thuoc-ke-online',
      it: 'righello-online',
    },
  },
  'pdf-compress': {
    localized: true,
    slugs: {
      en: 'compress-pdf-to-size',
      es: 'comprimir-pdf-a-un-tamano',
      'pt-BR': 'comprimir-pdf-para-tamanho',
      id: 'kompres-pdf-ke-ukuran',
      fr: 'compresser-un-pdf-a-une-taille',
      de: 'pdf-auf-groesse-komprimieren',
      ru: 'szhat-pdf-do-razmera',
      tr: 'pdf-boyutunu-kucult',
      vi: 'nen-pdf-theo-kich-thuoc',
      it: 'comprimere-pdf-a-dimensione',
    },
  },
  'camera-mic-test': {
    localized: true,
    slugs: {
      en: 'webcam-microphone-test',
      es: 'test-de-camara-y-microfono',
      'pt-BR': 'teste-de-webcam-e-microfone',
      id: 'tes-kamera-dan-mikrofon',
      fr: 'test-camera-et-microphone',
      de: 'webcam-mikrofon-test',
      ru: 'test-kamery-i-mikrofona',
      tr: 'kamera-ve-mikrofon-testi',
      vi: 'kiem-tra-webcam-va-micro',
      it: 'test-webcam-e-microfono',
    },
  },
  'random-word': {
    localized: true,
    slugs: {
      en: 'random-word-generator',
      es: 'generador-de-palabras-aleatorias',
      'pt-BR': 'gerador-de-palavras-aleatorias',
      id: 'generator-kata-acak',
      fr: 'generateur-de-mots-aleatoires',
      de: 'zufallswortgenerator',
      ru: 'generator-sluchaynyh-slov',
      tr: 'rastgele-kelime-uretici',
      vi: 'tao-tu-ngau-nhien',
      it: 'generatore-di-parole-casuali',
    },
  },
  'pdf-merge': {
    localized: true,
    slugs: {
      en: 'merge-pdf',
      es: 'unir-pdf',
      'pt-BR': 'juntar-pdf',
      id: 'gabungkan-pdf',
      fr: 'fusionner-pdf',
      de: 'pdf-zusammenfuegen',
      ru: 'obedinit-pdf',
      tr: 'pdf-birlestir',
      vi: 'gop-pdf',
      it: 'unire-pdf',
    },
  },
  'screenshot-stitch': {
    localized: true,
    slugs: {
      en: 'stitch-screenshots',
      es: 'unir-capturas-de-pantalla',
      'pt-BR': 'juntar-capturas-de-tela',
      id: 'gabungkan-tangkapan-layar',
      fr: 'assembler-des-captures-decran',
      de: 'screenshots-zusammenfuegen',
      ru: 'obedinit-skrinshoty',
      tr: 'ekran-goruntusu-birlestirme',
      vi: 'ghep-anh-chup-man-hinh',
      it: 'unire-screenshot',
    },
  },
  'screenshot-split': {
    localized: true,
    slugs: {
      en: 'split-a-long-screenshot',
      es: 'dividir-una-captura-larga',
      'pt-BR': 'dividir-uma-captura-longa',
      id: 'pisah-tangkapan-layar-panjang',
      fr: 'decouper-une-longue-capture',
      de: 'langen-screenshot-teilen',
      ru: 'razdelit-dlinnyy-skrinshot',
      tr: 'uzun-ekran-goruntusunu-bol',
      vi: 'chia-anh-chup-man-hinh-dai',
      it: 'dividere-uno-screenshot-lungo',
    },
  },
  'color-picker': {
    localized: true,
    slugs: {
      en: 'color-picker-from-image',
      es: 'selector-de-color-de-imagen',
      'pt-BR': 'seletor-de-cor-da-imagem',
      id: 'pemilih-warna-dari-gambar',
      fr: 'pipette-a-couleurs-dune-image',
      de: 'farbwaehler-aus-bild',
      ru: 'pipetka-tsveta-iz-izobrazheniya',
      tr: 'gorselden-renk-secici',
      vi: 'chon-mau-tu-anh',
      it: 'selettore-di-colori-da-immagine',
    },
  },
  'batch-rename': {
    localized: true,
    slugs: {
      en: 'batch-rename-images',
      es: 'renombrar-imagenes-por-lotes',
      'pt-BR': 'renomear-imagens-em-lote',
      id: 'ganti-nama-gambar-massal',
      fr: 'renommer-des-images-en-lot',
      de: 'bilder-stapelweise-umbenennen',
      ru: 'pereimenovat-izobrazheniya-paketno',
      tr: 'toplu-resim-yeniden-adlandirma',
      vi: 'doi-ten-hang-loat-anh',
      it: 'rinominare-immagini-in-blocco',
    },
  },
  'pdf-password': {
    localized: true,
    slugs: {
      en: 'password-protect-pdf',
      es: 'proteger-pdf-con-contrasena',
      'pt-BR': 'proteger-pdf-com-senha',
      id: 'proteksi-pdf-dengan-kata-sandi',
      fr: 'proteger-un-pdf-par-mot-de-passe',
      de: 'pdf-mit-passwort-schuetzen',
      ru: 'zashchitit-pdf-parolem',
      tr: 'pdf-parola-koruma',
      vi: 'dat-mat-khau-cho-pdf',
      it: 'proteggere-pdf-con-password',
    },
  },
  'sheet-convert': {
    localized: true,
    slugs: {
      en: 'csv-to-excel-converter',
      es: 'convertir-csv-a-excel',
      'pt-BR': 'converter-csv-para-excel',
      id: 'konversi-csv-ke-excel',
      fr: 'convertir-csv-en-excel',
      de: 'csv-in-excel-umwandeln',
      ru: 'konvertirovat-csv-v-excel',
      tr: 'csv-excel-donusturucu',
      vi: 'chuyen-csv-sang-excel',
      it: 'convertire-csv-in-excel',
    },
  },
  'font-coverage': {
    localized: true,
    slugs: {
      en: 'font-character-checker',
      es: 'comprobar-caracteres-de-fuente',
      'pt-BR': 'verificar-caracteres-da-fonte',
      id: 'cek-karakter-font',
      fr: 'verifier-les-caracteres-d-une-police',
      de: 'schriftart-zeichen-pruefen',
      ru: 'proverit-simvoly-shrifta',
      tr: 'font-karakter-denetleyici',
      vi: 'kiem-tra-ky-tu-phong-chu',
      it: 'verificare-caratteri-del-font',
    },
  },
  'font-style': {
    localized: true,
    slugs: {
      en: 'font-style-finder',
      es: 'encontrar-fuente-por-estilo',
      'pt-BR': 'encontrar-fonte-por-estilo',
      id: 'cari-font-berdasarkan-gaya',
      fr: 'trouver-une-police-par-style',
      de: 'schriftart-nach-stil-finden',
      ru: 'podobrat-shrift-po-stilyu',
      tr: 'stile-gore-font-bul',
      vi: 'tim-phong-chu-theo-phong-cach',
      it: 'trovare-font-per-stile',
    },
  },
  'image-to-pdf': {
    localized: true,
    slugs: {
      en: 'image-to-pdf',
      es: 'imagen-a-pdf',
      'pt-BR': 'imagem-para-pdf',
      id: 'gambar-ke-pdf',
      fr: 'image-en-pdf',
      de: 'bild-in-pdf-umwandeln',
      ru: 'izobrazhenie-v-pdf',
      tr: 'resimden-pdf-olustur',
      vi: 'chuyen-anh-sang-pdf',
      it: 'immagine-in-pdf',
    },
  },
  'image-watermark': {
    localized: true,
    slugs: {
      en: 'add-watermark-to-image',
      es: 'agregar-marca-de-agua-a-imagen',
      'pt-BR': 'adicionar-marca-dagua-em-imagem',
      id: 'tambah-watermark-ke-gambar',
      fr: 'ajouter-un-filigrane-a-une-image',
      de: 'wasserzeichen-zu-bild-hinzufuegen',
      ru: 'dobavit-vodyanoy-znak-na-izobrazhenie',
      tr: 'resme-filigran-ekle',
      vi: 'them-hinh-mo-vao-anh',
      it: 'aggiungere-filigrana-a-immagine',
    },
  },
  'file-inspect': {
    localized: true,
    slugs: {
      en: 'inspect-a-file',
      es: 'inspeccionar-un-archivo',
      'pt-BR': 'inspecionar-um-arquivo',
      id: 'periksa-isi-file',
      fr: 'inspecter-un-fichier',
      de: 'datei-untersuchen',
      ru: 'proverit-fayl',
      tr: 'dosyayi-incele',
      vi: 'kiem-tra-tep',
      it: 'ispezionare-un-file',
    },
  },
  'image-convert': {
    localized: true,
    slugs: {
      en: 'convert-image-format',
      es: 'convertir-formato-de-imagen',
      'pt-BR': 'converter-formato-de-imagem',
      id: 'konversi-format-gambar',
      fr: 'convertir-le-format-dune-image',
      de: 'bildformat-umwandeln',
      ru: 'konvertirovat-format-izobrazheniya',
      tr: 'resim-bicimini-donustur',
      vi: 'chuyen-doi-dinh-dang-anh',
      it: 'convertire-formato-immagine',
    },
  },
  'pdf-split': {
    localized: true,
    slugs: {
      en: 'split-a-pdf',
      es: 'dividir-un-pdf',
      'pt-BR': 'dividir-um-pdf',
      id: 'pisah-halaman-pdf',
      fr: 'diviser-un-pdf',
      de: 'pdf-teilen',
      ru: 'razdelit-pdf',
      tr: 'pdf-bol',
      vi: 'tach-file-pdf',
      it: 'dividere-un-pdf',
    },
  },
  'pdf-to-images': {
    localized: true,
    slugs: {
      en: 'pdf-to-images',
      es: 'pdf-a-imagenes',
      'pt-BR': 'pdf-para-imagens',
      id: 'pdf-ke-gambar',
      fr: 'pdf-en-images',
      de: 'pdf-in-bilder-umwandeln',
      ru: 'pdf-v-izobrazheniya',
      tr: 'pdf-den-resme',
      vi: 'pdf-sang-anh',
      it: 'pdf-in-immagini',
    },
  },
  redact: {
    localized: true,
    slugs: {
      en: 'redact-a-document',
      es: 'censurar-un-documento',
      'pt-BR': 'tarjar-um-documento',
      id: 'sensor-dokumen',
      fr: 'caviarder-un-document',
      de: 'dokument-schwaerzen',
      ru: 'zakrasit-dannye-v-dokumente',
      tr: 'belgeyi-karart',
      vi: 'che-thong-tin-trong-tai-lieu',
      it: 'oscurare-un-documento',
    },
  },
  'sheet-clean': {
    localized: true,
    slugs: {
      en: 'clean-up-a-spreadsheet',
      es: 'limpiar-una-hoja-de-calculo',
      'pt-BR': 'limpar-uma-planilha',
      id: 'bersihkan-spreadsheet',
      fr: 'nettoyer-une-feuille-de-calcul',
      de: 'tabelle-bereinigen',
      ru: 'ochistit-tablitsu',
      tr: 'elektronik-tabloyu-temizle',
      vi: 'don-dep-bang-tinh',
      it: 'pulire-un-foglio-di-calcolo',
    },
  },
  'image-resize': {
    localized: true,
    slugs: {
      en: 'resize-image-to-exact-size',
      es: 'redimensionar-imagen-a-medida-exacta',
      'pt-BR': 'redimensionar-imagem-para-medida-exata',
      id: 'ubah-ukuran-gambar-persis',
      fr: 'redimensionner-une-image-en-pixels-exacts',
      de: 'bild-auf-genaue-groesse-bringen',
      ru: 'izmenit-razmer-izobrazheniya-tochno',
      tr: 'resmi-tam-olcuye-getir',
      vi: 'doi-kich-thuoc-anh-chinh-xac',
      it: 'ridimensionare-immagine-a-misura-esatta',
    },
  },
  'image-crop': {
    localized: true,
    slugs: {
      en: 'crop-an-image',
      es: 'recortar-una-imagen',
      'pt-BR': 'cortar-uma-imagem',
      id: 'potong-gambar',
      fr: 'recadrer-une-image',
      de: 'bild-zuschneiden',
      ru: 'obrezat-izobrazhenie',
      tr: 'resmi-kirp',
      vi: 'cat-anh',
      it: 'ritagliare-un-immagine',
    },
  },
  about: {
    localized: true,
    slugs: {
      en: 'about',
      es: 'sobre-nosotros',
      'pt-BR': 'sobre',
      id: 'tentang',
      fr: 'a-propos',
      de: 'ueber-uns',
      ru: 'o-nas',
      tr: 'hakkinda',
      vi: 'gioi-thieu',
      it: 'chi-siamo',
    },
  },
  contact: {
    // Localized, unlike the policy pages: this is short, safely translatable
    // copy, and someone who lands on a German page and wants to reach us should
    // not be handed an English page to do it.
    localized: true,
    slugs: {
      en: 'contact',
      es: 'contacto',
      'pt-BR': 'contato',
      id: 'kontak',
      fr: 'contact',
      de: 'kontakt',
      ru: 'kontakty',
      tr: 'iletisim',
      vi: 'lien-he',
      it: 'contatti',
    },
  },
  build: {
    // The hub. English-only for the same reason as the guides themselves.
    localized: false,
    slugs: { en: 'build' },
  },
  'how-it-works': {
    // Single-locale for the same reason as ../content/articles: this is long
    // technical writing whose whole value is precision, and a machine-translated
    // approximation of a precise claim is just a wrong claim.
    localized: false,
    slugs: { en: 'how-it-works' },
  },
  privacy: {
    localized: false,
    slugs: { en: 'privacy' },
  },
  terms: {
    // Single-locale for the same reason as the privacy policy: a
    // machine-translated liability disclaimer is worse than no translation.
    localized: false,
    slugs: { en: 'terms' },
  },
};

/**
 * One page per build guide, at `/build/<the tool's English slug>`.
 *
 * Generated rather than written out so the URL of a guide can never drift from
 * the URL of the tool it is about. Multi-segment slugs work because
 * `resolveRoute` matches the whole remainder of the path, not one segment.
 */
const BUILD_ROUTES = Object.fromEntries(
  BUILD_GUIDE_TOOLS.map((tool) => [
    `build/${tool}`,
    { localized: false, slugs: { en: `build/${STATIC_ROUTES[tool].slugs.en}` } } satisfies RouteDef,
  ]),
) as Record<BuildKey, RouteDef>;

/**
 * One hub page per category, listing the tools in it.
 *
 * Short, plural, keyword-bearing slugs, translated like every other localized
 * page: these are the header's navigation targets and the shortest path a
 * returning visitor has to the tool they came back for. PDF is the same word in
 * every locale we ship, so it carries only the English slug and every locale
 * falls back to it.
 */
const CATEGORY_SLUGS: Record<Category, { en: string } & Partial<Record<LocaleCode, string>>> = {
  image: {
    en: 'images',
    es: 'imagenes',
    'pt-BR': 'imagens',
    id: 'gambar',
    fr: 'images',
    de: 'bilder',
    ru: 'izobrazheniya',
    tr: 'resimler',
    vi: 'hinh-anh',
    it: 'immagini',
  },
  pdf: { en: 'pdf' },
  video: {
    en: 'videos',
    es: 'videos',
    'pt-BR': 'videos',
    id: 'video',
    fr: 'videos',
    de: 'videos',
    ru: 'video',
    tr: 'videolar',
    vi: 'video',
    it: 'video',
  },
  data: {
    en: 'spreadsheets',
    es: 'hojas-de-calculo',
    'pt-BR': 'planilhas',
    id: 'spreadsheet',
    fr: 'feuilles-de-calcul',
    de: 'tabellen',
    ru: 'tablitsy',
    tr: 'elektronik-tablolar',
    vi: 'bang-tinh',
    it: 'fogli-di-calcolo',
  },
  text: {
    en: 'text',
    es: 'texto',
    'pt-BR': 'texto',
    id: 'teks',
    fr: 'texte',
    de: 'text',
    ru: 'tekst',
    tr: 'metin',
    vi: 'van-ban',
    it: 'testo',
  },
  developer: {
    en: 'developer',
    es: 'desarrollo',
    'pt-BR': 'desenvolvimento',
    fr: 'developpeurs',
    de: 'entwickler',
    ru: 'razrabotchikam',
    tr: 'gelistirici',
    vi: 'lap-trinh',
    it: 'sviluppatori',
  },
  design: { en: 'design', es: 'diseno', id: 'desain', ru: 'dizayn', tr: 'tasarim', vi: 'thiet-ke' },
  files: {
    en: 'files',
    es: 'archivos',
    'pt-BR': 'arquivos',
    id: 'berkas',
    fr: 'fichiers',
    de: 'dateien',
    ru: 'fayly',
    tr: 'dosyalar',
    vi: 'tep',
    it: 'file',
  },
  utilities: {
    en: 'everyday',
    es: 'dia-a-dia',
    'pt-BR': 'dia-a-dia',
    id: 'sehari-hari',
    fr: 'quotidien',
    de: 'alltag',
    ru: 'na-kazhdyy-den',
    tr: 'gunluk',
    vi: 'hang-ngay',
    it: 'ogni-giorno',
  },
  business: { en: 'work-and-money' },
  social: { en: 'social' },
  security: {
    en: 'privacy-tools',
    es: 'privacidad',
    'pt-BR': 'privacidade',
    id: 'privasi',
    fr: 'confidentialite',
    de: 'datenschutz',
    ru: 'privatnost',
    tr: 'gizlilik',
    vi: 'quyen-rieng-tu',
    it: 'riservatezza',
  },
  device: {
    en: 'device-tests',
    es: 'pruebas-de-dispositivo',
    'pt-BR': 'testes-de-dispositivo',
    id: 'tes-perangkat',
    fr: 'tests-materiel',
    de: 'geraete-tests',
    ru: 'testy-ustroystv',
    tr: 'cihaz-testleri',
    vi: 'kiem-tra-thiet-bi',
    it: 'test-dispositivo',
  },
};

const CATEGORY_ROUTES = Object.fromEntries(
  CATEGORIES.map((c) => [categoryRouteKey(c), { localized: true, slugs: CATEGORY_SLUGS[c] }]),
) as Record<CategoryKey, RouteDef>;

const ENGLISH_ROUTES = Object.fromEntries(
  ENGLISH_TOOLS.map((t) => [t.key, { localized: false, slugs: { en: t.slug } }]),
) as Record<EnglishToolKey, RouteDef>;

export const ROUTES: Record<RouteKey, RouteDef> = {
  ...STATIC_ROUTES,
  ...BUILD_ROUTES,
  ...CATEGORY_ROUTES,
  ...ENGLISH_ROUTES,
};

export const ROUTE_KEYS = Object.keys(ROUTES) as RouteKey[];

export const SITE = 'https://yappykit.com';

/** The slug for a route in a locale, falling back to English. */
export function slugFor(key: RouteKey, locale: LocaleCode): string {
  const def = ROUTES[key];
  if (!def.localized) return def.slugs.en;
  return def.slugs[locale] ?? def.slugs.en;
}

/** The absolute path for a route in a locale. Never has a trailing slash (except '/'). */
export function pathFor(key: RouteKey, locale: LocaleCode): string {
  const def = ROUTES[key];
  const effective = def.localized ? locale : DEFAULT_LOCALE;
  return pathWithSlug(effective, slugFor(key, effective));
}

/** A locale's path for any slug, including one we have stopped serving. */
function pathWithSlug(locale: LocaleCode, slug: string): string {
  const prefix = locale === DEFAULT_LOCALE ? '' : `/${localePrefix(locale)}`;
  if (!slug) return prefix || '/';
  return `${prefix}/${slug}`;
}

/** The full canonical URL for a route in a locale. */
export function urlFor(key: RouteKey, locale: LocaleCode): string {
  return SITE + pathFor(key, locale);
}

function localePrefix(code: LocaleCode): string {
  const l = LOCALES.find((x) => x.code === code);
  if (!l) throw new Error(`Unknown locale: ${code}`);
  return l.prefix;
}

/** Reverse of `pathFor`. Returns null when the path matches no known route. */
export function resolveRoute(pathname: string): { key: RouteKey; locale: LocaleCode } | null {
  const clean = pathname !== '/' ? pathname.replace(/\/+$/, '') : pathname;
  const { locale, rest } = splitLocale(clean);
  const slug = rest === '/' ? '' : rest.slice(1);

  for (const key of ROUTE_KEYS) {
    const def = ROUTES[key];
    // An un-localized route only exists at its English URL.
    if (!def.localized) {
      if (locale === DEFAULT_LOCALE && slug === def.slugs.en) return { key, locale: DEFAULT_LOCALE };
      continue;
    }
    if (slugFor(key, locale) !== slug) continue;
    const c = categoryFor(key);
    if (c && !categoryHasTools(c, locale)) continue;
    return { key, locale };
  }
  return null;
}

/**
 * Slugs we have served and no longer serve.
 *
 * ROUTES only knows the URL a page has now, so a rename quietly turns
 * yesterday's URL into a 404 for anyone holding the link, and there is nothing
 * left in the table to notice. These rows are what `_redirects` is generated
 * from, so the redirect cannot drift from the rename that caused it.
 *
 * Only add a row for a slug that actually shipped. A slug changed before it was
 * deployed never existed and needs no redirect.
 */
const RETIRED: { key: RouteKey; slugs: { en: string } & Partial<Record<LocaleCode, string>> }[] = [
  {
    // Shipped as "font finder", renamed within the day. The generic term is
    // mostly people wanting a typeface identified from a screenshot, which this
    // tool deliberately does not do, so it would have earned clicks that bounce.
    // docs/06: head terms are not the target.
    key: 'font-coverage',
    slugs: {
      en: 'font-finder',
      es: 'buscador-de-fuentes',
      'pt-BR': 'localizador-de-fontes',
      id: 'pencari-font',
      fr: 'trouver-une-police',
      de: 'schriftart-finden',
      ru: 'podobrat-shrift',
      tr: 'font-bulucu',
      vi: 'tim-phong-chu',
      it: 'trova-font',
    },
  },
  {
    // The "Text & fonts" hub, until the font tools moved to Design in the
    // Game Night layout. Its slugs all said "fonts", so they go to Design.
    key: 'category/design',
    slugs: {
      en: 'fonts',
      es: 'fuentes',
      'pt-BR': 'fontes',
      id: 'font',
      fr: 'polices',
      de: 'schriftarten',
      ru: 'shrifty',
      tr: 'fontlar',
      vi: 'phong-chu',
      it: 'font',
    },
  },
];

export interface Redirect {
  from: string;
  to: string;
}

/**
 * One-way slugs for a two-way tool. Other catalogues, and searches, split
 * "base64 encode" and "base64 decode" into two pages; here one page does both,
 * so the decode slug is sent to it rather than left as a 404 or built as a
 * second page that would compete with the first. The same goes for a name
 * other catalogues use for a tool we already have ("unix-timestamp" for the
 * timestamp converter). The slugs are English; the target may be any tool,
 * reached at its English URL.
 */
const ALIASES: { slug: string; key: AnyToolKey }[] = [
  { slug: 'base64-decode', key: 'base64' },
  { slug: 'url-decoder', key: 'url-encoder' },
  { slug: 'html-decode', key: 'html-entities' },
  { slug: 'hex-decoder', key: 'hex-encoder' },
  { slug: 'mesh-gradient-generator', key: 'gradient-generator' },
  { slug: 'emi-calculator', key: 'loan-calculator' },
  { slug: 'camel-case', key: 'case-converter' },
  { slug: 'pascal-case', key: 'case-converter' },
  { slug: 'snake-case', key: 'case-converter' },
  { slug: 'constant-case', key: 'case-converter' },
  { slug: 'kebab-case', key: 'case-converter' },
  { slug: 'dot-case', key: 'case-converter' },
  { slug: 'path-case', key: 'case-converter' },
  { slug: 'title-case', key: 'case-converter' },
  { slug: 'sentence-case', key: 'case-converter' },
  { slug: 'uppercase', key: 'case-converter' },
  { slug: 'lowercase', key: 'case-converter' },
  { slug: 'code-point-converter', key: 'unicode-inspector' },
  { slug: 'ascii-converter', key: 'unicode-inspector' },
  { slug: 'utm-cleaner', key: 'url-cleaner' },
  { slug: 'unix-timestamp', key: 'timestamp-converter' },
  { slug: 'semver-parser', key: 'semver-calculator' },
  { slug: 'jwt-inspect', key: 'jwt-decoder' },
  { slug: 'text-diff', key: 'diff-checker' },
  { slug: 'pdf-protect', key: 'pdf-password' },
  { slug: 'unlock-pdf', key: 'pdf-password' },
  { slug: 'remove-pdf-password', key: 'pdf-password' },
  { slug: 'timezone-converter', key: 'world-clock' },
  { slug: 'color-tools', key: 'color-picker' },
  { slug: 'pdf-to-jpg', key: 'pdf-to-images' },
  { slug: 'pdf-to-png', key: 'pdf-to-images' },
  { slug: 'decrypt-text', key: 'encrypt-text' },
  { slug: 'random-hex', key: 'random-string' },
  { slug: 'random-base64', key: 'random-string' },
  { slug: 'secret-generator', key: 'random-string' },
  { slug: 'line-break-formatter', key: 'caption-formatter' },
  { slug: 'responsive-font-calculator', key: 'clamp-generator' },
  { slug: 'pattern-generator', key: 'css-pattern-generator' },
  { slug: 'decrypt-file', key: 'encrypt-file' },
  { slug: 'file-type-detector', key: 'file-inspect' },
  { slug: 'folder-inspector', key: 'file-size-analyzer' },
  { slug: 'zip-browser', key: 'zip-tool' },
  { slug: 'csv-studio', key: 'csv-analyzer' },
  { slug: 'json-studio', key: 'json-viewer' },
  { slug: 'batch-rotate', key: 'image-rotate' },
  { slug: 'color-blindness-simulator', key: 'image-color-blindness' },
  { slug: 'image-metadata', key: 'exif-viewer' },
  { slug: 'image-optimizer', key: 'image-compress' },
  { slug: 'avif-to-jpg', key: 'image-convert' },
  { slug: 'avif-to-png', key: 'image-convert' },
  { slug: 'bmp-to-png', key: 'image-convert' },
  { slug: 'jpg-to-png', key: 'image-convert' },
  { slug: 'jpg-to-webp', key: 'image-convert' },
  { slug: 'png-to-jpg', key: 'image-convert' },
  { slug: 'png-to-webp', key: 'image-convert' },
  { slug: 'webp-to-jpg', key: 'image-convert' },
  { slug: 'webp-to-png', key: 'image-convert' },
  { slug: 'image-filters', key: 'image-effects' },
  { slug: 'pdf-organizer', key: 'pdf-reorder' },
  { slug: 'pdf-structure', key: 'pdf-inspector' },
  { slug: 'gif-maker-media', key: 'gif-maker' },
  { slug: 'gif-to-png', key: 'gif-frames' },
  { slug: 'color-extractor', key: 'color-picker' },
  { slug: 'image-palette', key: 'color-picker' },
  { slug: 'pixel-art-maker', key: 'image-pixelate' },
  { slug: 'css-playground', key: 'html-playground' },
  { slug: 'batch-compress', key: 'image-compress' },
  { slug: 'batch-convert', key: 'image-convert' },
  { slug: 'remove-white-background', key: 'remove-background' },
  { slug: 'css-noise-generator', key: 'noise-texture-generator' },
];

/**
 * Every retired URL and where it lives now.
 *
 * Built with the same per-locale fallback the old paths were built with, so a
 * locale that served the English slug then gets a redirect from the English
 * slug now.
 */
export function redirects(locales: readonly Locale[] = LOCALES): Redirect[] {
  const out: Redirect[] = [];
  for (const retired of RETIRED) {
    for (const l of locales) {
      const from = pathWithSlug(l.code, retired.slugs[l.code] ?? retired.slugs.en);
      const to = pathFor(retired.key, l.code);
      // A locale whose slug did not change would otherwise redirect to itself.
      if (from !== to) out.push({ from, to });
    }
  }
  if (locales.some((l) => l.code === DEFAULT_LOCALE)) {
    for (const a of ALIASES) out.push({ from: `/${a.slug}`, to: pathFor(a.key, DEFAULT_LOCALE) });
  }
  return out;
}

export interface Alternate {
  hreflang: string;
  href: string;
}

/**
 * hreflang alternates for a route: one per locale plus `x-default` pointing at
 * English. Google requires every alternate set to be reciprocal and to include
 * the page itself, which emitting from this single table guarantees.
 */
export function alternatesFor(key: RouteKey, locales: readonly Locale[] = LOCALES): Alternate[] {
  if (!ROUTES[key].localized) return [];
  // A hub with no tools in a language has no page there, so it gets no hreflang.
  const c = categoryFor(key);
  const alts: Alternate[] = locales
    .filter((l) => !c || categoryHasTools(c, l.code))
    .map((l) => ({ hreflang: l.code, href: urlFor(key, l.code) }));
  if (alts.length === 0) return [];
  alts.push({ hreflang: 'x-default', href: urlFor(key, DEFAULT_LOCALE) });
  return alts;
}

/** Every page the site serves — the input to prerendering and the sitemap. */
export function allPaths(
  locales: readonly Locale[] = LOCALES,
): { key: RouteKey; locale: LocaleCode; path: string }[] {
  const out: { key: RouteKey; locale: LocaleCode; path: string }[] = [];
  for (const key of ROUTE_KEYS) {
    if (!ROUTES[key].localized) {
      out.push({ key, locale: DEFAULT_LOCALE, path: pathFor(key, DEFAULT_LOCALE) });
      continue;
    }
    const c = categoryFor(key);
    for (const l of locales) {
      if (c && !categoryHasTools(c, l.code)) continue;
      out.push({ key, locale: l.code, path: pathFor(key, l.code) });
    }
  }
  return out;
}

/**
 * The three tools cross-linked from a tool page.
 *
 * Hand-written by topic, because the link and its anchor text are a relevance
 * signal and the previous version threw that away: it walked TOOL_KEYS
 * cyclically, so /merge-pdf pointed at the screenshot stitcher and the metadata
 * remover and never once at /compress-pdf-to-size. Connected, but telling a
 * crawler nothing about what either page is about.
 *
 * What the cyclic walk did buy was the guarantee that no tool is ever orphaned,
 * and that survives here two ways: the same walk still pads a list shorter than
 * `count`, so a tool added to TOOL_KEYS and forgotten here still links out; and
 * routes.test.ts asserts that every tool is linked TO from at least one other,
 * which is the half a fallback cannot cover. Add a tool, and that test tells you
 * to wire it into a cluster rather than leaving it stranded.
 *
 * docs/06 asks for 3-5 related links on every tool page.
 */
const RELATED: Record<ToolKey, readonly ToolKey[]> = {
  'image-compress': ['image-resize', 'metadata-remove', 'image-convert'],
  'metadata-remove': ['batch-rename', 'image-compress', 'redact'],
  'spreadsheet-compare': ['sheet-clean', 'file-inspect', 'pdf-merge'],
  'video-compress': ['video-trim', 'image-compress', 'camera-mic-test'],
  'video-trim': ['video-split', 'video-speed', 'video-join'],
  'video-blur': ['video-annotate', 'redact', 'video-trim'],
  'video-annotate': ['video-blur', 'video-trim', 'image-watermark'],
  'video-reframe': ['video-trim', 'video-compress', 'image-crop'],
  'video-mute': ['video-extract-audio', 'video-trim', 'video-compress'],
  'video-extract-audio': ['video-mute', 'video-trim', 'video-compress'],
  'video-speed': ['video-trim', 'video-gif', 'video-compress'],
  'video-gif': ['video-trim', 'video-speed', 'video-frame'],
  'video-frame': ['video-gif', 'video-trim', 'image-crop'],
  'video-split': ['video-join', 'video-trim', 'video-compress'],
  'video-join': ['video-split', 'video-trim', 'video-reframe'],
  'passport-photo': ['image-compress', 'metadata-remove', 'document-scan'],
  'document-scan': ['image-to-pdf', 'pdf-merge', 'spreadsheet-compare'],
  'mouse-test': ['keyboard-test', 'camera-mic-test', 'ruler'],
  'keyboard-test': ['mouse-test', 'font-coverage', 'random-word'],
  ruler: ['mouse-test', 'keyboard-test', 'camera-mic-test'],
  'stream-timer': ['world-clock', 'camera-mic-test', 'ruler'],
  'world-clock': ['stream-timer', 'ruler', 'random-word'],
  'pdf-compress': ['pdf-split', 'pdf-merge', 'image-to-pdf'],
  'camera-mic-test': ['mouse-test', 'keyboard-test', 'stream-timer'],
  'random-word': ['font-coverage', 'keyboard-test', 'mouse-test'],
  'pdf-merge': ['pdf-split', 'pdf-compress', 'markdown-to-pdf'],
  'screenshot-stitch': ['screenshot-split', 'image-compress', 'pdf-merge'],
  'screenshot-split': ['screenshot-stitch', 'image-crop', 'image-compress'],
  'color-picker': ['image-convert', 'font-style', 'image-crop'],
  'batch-rename': ['metadata-remove', 'image-compress', 'image-convert'],
  'sheet-convert': ['sheet-clean', 'spreadsheet-compare', 'file-inspect'],
  'font-coverage': ['font-style', 'random-word', 'keyboard-test'],
  'font-style': ['color-picker', 'font-coverage', 'random-word'],
  'image-to-pdf': ['pdf-to-images', 'markdown-to-pdf', 'pdf-merge'],
  'image-watermark': ['color-picker', 'metadata-remove', 'image-compress'],
  'file-inspect': ['image-convert', 'metadata-remove', 'image-compress'],
  'image-convert': ['image-resize', 'image-compress', 'image-watermark'],
  'image-resize': ['image-crop', 'image-compress', 'image-convert'],
  'image-crop': ['image-resize', 'image-compress', 'passport-photo'],
  'pdf-split': ['pdf-to-images', 'pdf-merge', 'pdf-password'],
  'pdf-to-images': ['image-to-pdf', 'pdf-split', 'image-convert'],
  redact: ['metadata-remove', 'pdf-password', 'file-inspect'],
  'sheet-clean': ['sheet-convert', 'spreadsheet-compare', 'redact'],
  'pdf-password': ['redact', 'metadata-remove', 'pdf-merge'],
  'markdown-to-pdf': ['image-to-pdf', 'pdf-merge', 'mermaid-editor'],
  'mermaid-editor': ['markdown-to-pdf', 'image-convert', 'image-to-pdf'],
};

/** Related tools for any tool. English-only tools name theirs in the registry. */
export function relatedFor(key: AnyToolKey): AnyToolKey[] {
  if (isEnglishTool(key)) return ENGLISH_TOOLS.find((t) => t.key === key)!.related.filter(isTool);
  return relatedTools(key);
}

export function relatedTools(key: ToolKey, count = 3): ToolKey[] {
  const i = TOOL_KEYS.indexOf(key);
  if (i < 0) return [];

  const out: ToolKey[] = (RELATED[key] ?? []).slice(0, count);

  // Pad from the catalogue, skipping anything already listed. Only reached when
  // a tool has no entry above or when a caller asks for more than it has.
  for (let n = 1; out.length < count && n < TOOL_KEYS.length; n++) {
    const candidate = TOOL_KEYS[(i + n) % TOOL_KEYS.length]!;
    if (!out.includes(candidate)) out.push(candidate);
  }
  return out;
}
