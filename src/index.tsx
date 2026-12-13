import { render } from 'solid-js/web';
import { initAnalytics } from './lib/analytics';
import { Router, Route, useLocation } from '@solidjs/router';
import { createEffect, lazy, Show, type Component, type ParentProps } from 'solid-js';
import 'virtual:uno.css';
import '@algorisys/zen-ui-core/tokens.css'; // shared --zen-color-* palette (light + dark)
import './styles/tokens.css';
import './styles/game.css'; // Game Night components, shared with the prerendered pages
import { registerSW } from 'virtual:pwa-register';
import { rememberUpdater } from './lib/sw';
import { reloadWhenIdle } from './lib/work-guard';
import Landing from './routes/index';
import Header from './components/Header';
import Footer from './components/Footer';
import { I18nProvider, SHIPPED, loadMessages, localeFromPath } from './i18n/runtime';
import { getLocale } from './i18n/locales';
import { needsOwnDocument } from './core/document/own-document';
import {
  BUILD_GUIDE_TOOLS,
  CATEGORIES,
  ROUTE_KEYS,
  ROUTES,
  categoryRouteKey,
  pathFor,
  resolveRoute,
  type BuildKey,
  type CategoryKey,
  type RouteKey,
} from './i18n/routes';

// Register the service worker so the tools keep working offline once cached.
// The updater is kept so the footer can offer "refresh" and actually activate a
// waiting build rather than reloading into the same cache.
//
// onNeedReload replaces the reload auto-update mode would otherwise do on its
// own the instant a new build activates, which took the work of anyone mid-export
// with it. See lib/work-guard.
rememberUpdater(
  registerSW({ immediate: true, onNeedReload: () => reloadWhenIdle(() => window.location.reload()) }),
);

// Tool routes are lazy so their (eventually heavy) code and WASM never land in
// the landing-page bundle. The landing route is imported eagerly because it is
// the SEO asset and must paint immediately.
const BuildGuidePage = lazy(() => import('./routes/build-guide'));
const CategoryHub = lazy(() => import('./routes/category'));

const COMPONENTS: Record<RouteKey, Component> = {
  home: Landing,
  contact: lazy(() => import('./routes/contact')),
  'how-it-works': lazy(() => import('./routes/how-it-works')),
  'image-compress': lazy(() => import('./routes/tools/image-compressor')),
  'spreadsheet-compare': lazy(() => import('./routes/tools/spreadsheet-compare')),
  'metadata-remove': lazy(() => import('./routes/tools/metadata-cleaner')),
  'video-compress': lazy(() => import('./routes/tools/video-compressor')),
  'video-trim': lazy(() => import('./routes/tools/video-trim')),
  'video-blur': lazy(() => import('./routes/tools/video-blur')),
  'video-annotate': lazy(() => import('./routes/tools/video-annotate')),
  'video-reframe': lazy(() => import('./routes/tools/video-reframe')),
  'video-mute': lazy(() => import('./routes/tools/video-mute')),
  'video-extract-audio': lazy(() => import('./routes/tools/video-extract-audio')),
  'video-speed': lazy(() => import('./routes/tools/video-speed')),
  'video-gif': lazy(() => import('./routes/tools/video-gif')),
  'video-frame': lazy(() => import('./routes/tools/video-frame')),
  'video-split': lazy(() => import('./routes/tools/video-split')),
  'video-join': lazy(() => import('./routes/tools/video-join')),
  'passport-photo': lazy(() => import('./routes/tools/passport-photo')),
  'document-scan': lazy(() => import('./routes/tools/document-scanner')),
  'mouse-test': lazy(() => import('./routes/tools/mouse-test')),
  'keyboard-test': lazy(() => import('./routes/tools/keyboard-test')),
  ruler: lazy(() => import('./routes/tools/ruler')),
  'pdf-compress': lazy(() => import('./routes/tools/pdf-compressor')),
  'camera-mic-test': lazy(() => import('./routes/tools/camera-mic-test')),
  'random-word': lazy(() => import('./routes/tools/random-word')),
  'pdf-merge': lazy(() => import('./routes/tools/pdf-merger')),
  'pdf-password': lazy(() => import('./routes/tools/pdf-password')),
  'screenshot-stitch': lazy(() => import('./routes/tools/screenshot-stitcher')),
  'font-coverage': lazy(() => import('./routes/tools/font-checker')),
  'font-style': lazy(() => import('./routes/tools/font-stylist')),
  'image-to-pdf': lazy(() => import('./routes/tools/image-to-pdf')),
  'markdown-to-pdf': lazy(() => import('./routes/tools/markdown-to-pdf')),
  'mermaid-editor': lazy(() => import('./routes/tools/mermaid-editor')),
  'image-watermark': lazy(() => import('./routes/tools/image-watermark')),
  'file-inspect': lazy(() => import('./routes/tools/file-inspector')),
  'image-convert': lazy(() => import('./routes/tools/image-converter')),
  'pdf-split': lazy(() => import('./routes/tools/pdf-splitter')),
  'pdf-to-images': lazy(() => import('./routes/tools/pdf-to-images')),
  redact: lazy(() => import('./routes/tools/redact')),
  'sheet-clean': lazy(() => import('./routes/tools/sheet-clean')),
  'image-resize': lazy(() => import('./routes/tools/image-resize')),
  'image-crop': lazy(() => import('./routes/tools/image-crop')),
  'screenshot-split': lazy(() => import('./routes/tools/screenshot-split')),
  'color-picker': lazy(() => import('./routes/tools/color-picker')),
  'batch-rename': lazy(() => import('./routes/tools/batch-rename')),
  'sheet-convert': lazy(() => import('./routes/tools/sheet-convert')),
  'stream-timer': lazy(() => import('./routes/tools/stream-timer')),
  'world-clock': lazy(() => import('./routes/tools/world-clock')),
  // English-only tools (src/catalogue): one URL each, no locale variants.
  'pdf-to-text': lazy(() => import('./routes/tools/pdf-to-text')),
  base64: lazy(() => import('./routes/tools/base64')),
  'url-encoder': lazy(() => import('./routes/tools/url-encoder')),
  'html-entities': lazy(() => import('./routes/tools/html-entities')),
  'hex-encoder': lazy(() => import('./routes/tools/hex-encoder')),
  'base32-encoder': lazy(() => import('./routes/tools/base32-encoder')),
  'unicode-converter': lazy(() => import('./routes/tools/unicode-converter')),
  'compound-interest': lazy(() => import('./routes/tools/compound-interest')),
  'gradient-generator': lazy(() => import('./routes/tools/gradient-generator')),
  'subnet-calculator': lazy(() => import('./routes/tools/subnet-calculator')),
  'cidr-splitter': lazy(() => import('./routes/tools/cidr-splitter')),
  'ip-range-to-cidr': lazy(() => import('./routes/tools/ip-range-to-cidr')),
  'ipv6-calculator': lazy(() => import('./routes/tools/ipv6-calculator')),
  'ip-converter': lazy(() => import('./routes/tools/ip-converter')),
  'number-base-converter': lazy(() => import('./routes/tools/number-base-converter')),
  'timestamp-converter': lazy(() => import('./routes/tools/timestamp-converter')),
  'cron-helper': lazy(() => import('./routes/tools/cron-helper')),
  'semver-calculator': lazy(() => import('./routes/tools/semver-calculator')),
  'chmod-calculator': lazy(() => import('./routes/tools/chmod-calculator')),
  'url-parser': lazy(() => import('./routes/tools/url-parser')),
  'query-string-parser': lazy(() => import('./routes/tools/query-string-parser')),
  'query-string-builder': lazy(() => import('./routes/tools/query-string-builder')),
  'user-agent': lazy(() => import('./routes/tools/user-agent')),
  'mime-lookup': lazy(() => import('./routes/tools/mime-lookup')),
  'http-status': lazy(() => import('./routes/tools/http-status')),
  'http-headers-reference': lazy(() => import('./routes/tools/http-headers-reference')),
  'ascii-table': lazy(() => import('./routes/tools/ascii-table')),
  'git-commands': lazy(() => import('./routes/tools/git-commands')),
  'regex-library': lazy(() => import('./routes/tools/regex-library')),
  'hash-generator': lazy(() => import('./routes/tools/hash-generator')),
  'file-hash': lazy(() => import('./routes/tools/file-hash')),
  'jwt-decoder': lazy(() => import('./routes/tools/jwt-decoder')),
  'jwt-generator': lazy(() => import('./routes/tools/jwt-generator')),
  'totp-generator': lazy(() => import('./routes/tools/totp-generator')),
  'rsa-key-generator': lazy(() => import('./routes/tools/rsa-key-generator')),
  'key-pair-generator': lazy(() => import('./routes/tools/key-pair-generator')),
  'ssh-key-generator': lazy(() => import('./routes/tools/ssh-key-generator')),
  'request-code-generator': lazy(() => import('./routes/tools/request-code-generator')),
  'curl-converter': lazy(() => import('./routes/tools/curl-converter')),
  'http-client': lazy(() => import('./routes/tools/http-client')),
  'html-playground': lazy(() => import('./routes/tools/html-playground')),
  'javascript-playground': lazy(() => import('./routes/tools/javascript-playground')),
  'html-to-pdf': lazy(() => import('./routes/tools/html-to-pdf')),
  'uuid-generator': lazy(() => import('./routes/tools/uuid-generator')),
  'nanoid-generator': lazy(() => import('./routes/tools/nanoid-generator')),
  'random-string': lazy(() => import('./routes/tools/random-string')),
  'mock-json': lazy(() => import('./routes/tools/mock-json')),
  'gitignore-generator': lazy(() => import('./routes/tools/gitignore-generator')),
  'git-branch-name': lazy(() => import('./routes/tools/git-branch-name')),
  'conventional-commit': lazy(() => import('./routes/tools/conventional-commit')),
  'image-to-base64': lazy(() => import('./routes/tools/image-to-base64')),
  'loan-calculator': lazy(() => import('./routes/tools/loan-calculator')),
  'regex-tester': lazy(() => import('./routes/tools/regex-tester')),
  'hex-viewer': lazy(() => import('./routes/tools/hex-viewer')),
  'sql-insert-generator': lazy(() => import('./routes/tools/sql-insert-generator')),
  'css-minifier': lazy(() => import('./routes/tools/css-minifier')),
  'html-minifier': lazy(() => import('./routes/tools/html-minifier')),
  'html-formatter': lazy(() => import('./routes/tools/html-formatter')),
  'sql-formatter': lazy(() => import('./routes/tools/sql-formatter')),
  'sql-minifier': lazy(() => import('./routes/tools/sql-minifier')),
  'xml-formatter': lazy(() => import('./routes/tools/xml-formatter')),
  'xml-validator': lazy(() => import('./routes/tools/xml-validator')),
  'yaml-formatter': lazy(() => import('./routes/tools/yaml-formatter')),
  'case-converter': lazy(() => import('./routes/tools/case-converter')),
  'slug-generator': lazy(() => import('./routes/tools/slug-generator')),
  rot13: lazy(() => import('./routes/tools/rot13')),
  'morse-code': lazy(() => import('./routes/tools/morse-code')),
  'regex-escape': lazy(() => import('./routes/tools/regex-escape')),
  'whitespace-visualizer': lazy(() => import('./routes/tools/whitespace-visualizer')),
  'unicode-inspector': lazy(() => import('./routes/tools/unicode-inspector')),
  'url-cleaner': lazy(() => import('./routes/tools/url-cleaner')),
  'sql-in-clause': lazy(() => import('./routes/tools/sql-in-clause')),
  'diff-checker': lazy(() => import('./routes/tools/diff-checker')),
  'word-counter': lazy(() => import('./routes/tools/word-counter')),
  'character-counter': lazy(() => import('./routes/tools/character-counter')),
  'sentence-counter': lazy(() => import('./routes/tools/sentence-counter')),
  'paragraph-counter': lazy(() => import('./routes/tools/paragraph-counter')),
  'line-counter': lazy(() => import('./routes/tools/line-counter')),
  'reading-time': lazy(() => import('./routes/tools/reading-time')),
  'text-analyzer': lazy(() => import('./routes/tools/text-analyzer')),
  'sort-lines': lazy(() => import('./routes/tools/sort-lines')),
  'remove-duplicate-lines': lazy(() => import('./routes/tools/remove-duplicate-lines')),
  'remove-empty-lines': lazy(() => import('./routes/tools/remove-empty-lines')),
  'remove-extra-spaces': lazy(() => import('./routes/tools/remove-extra-spaces')),
  'trim-whitespace': lazy(() => import('./routes/tools/trim-whitespace')),
  'reverse-lines': lazy(() => import('./routes/tools/reverse-lines')),
  'shuffle-lines': lazy(() => import('./routes/tools/shuffle-lines')),
  'line-numbers': lazy(() => import('./routes/tools/line-numbers')),
  'text-cleaner': lazy(() => import('./routes/tools/text-cleaner')),
  'extract-emails': lazy(() => import('./routes/tools/extract-emails')),
  'extract-urls': lazy(() => import('./routes/tools/extract-urls')),
  'extract-phone-numbers': lazy(() => import('./routes/tools/extract-phone-numbers')),
  'extract-numbers': lazy(() => import('./routes/tools/extract-numbers')),
  'find-replace': lazy(() => import('./routes/tools/find-replace')),
  'duplicate-word-finder': lazy(() => import('./routes/tools/duplicate-word-finder')),
  'repeated-phrase-finder': lazy(() => import('./routes/tools/repeated-phrase-finder')),
  'smart-quotes': lazy(() => import('./routes/tools/smart-quotes')),
  'fancy-to-plain-text': lazy(() => import('./routes/tools/fancy-to-plain-text')),
  'markdown-preview': lazy(() => import('./routes/tools/markdown-preview')),
  'markdown-to-html': lazy(() => import('./routes/tools/markdown-to-html')),
  'html-to-markdown': lazy(() => import('./routes/tools/html-to-markdown')),
  'markdown-toc': lazy(() => import('./routes/tools/markdown-toc')),
  'markdown-link-extractor': lazy(() => import('./routes/tools/markdown-link-extractor')),
  'markdown-formatter': lazy(() => import('./routes/tools/markdown-formatter')),
  'markdown-diff': lazy(() => import('./routes/tools/markdown-diff')),
  'strip-html-tags': lazy(() => import('./routes/tools/strip-html-tags')),
  'markdown-editor': lazy(() => import('./routes/tools/markdown-editor')),
  'binary-converter': lazy(() => import('./routes/tools/binary-converter')),
  'github-url-parser': lazy(() => import('./routes/tools/github-url-parser')),
  'json-formatter': lazy(() => import('./routes/tools/json-formatter')),
  'json-minifier': lazy(() => import('./routes/tools/json-minifier')),
  'json-validator': lazy(() => import('./routes/tools/json-validator')),
  'json-escape': lazy(() => import('./routes/tools/json-escape')),
  'json-unescape': lazy(() => import('./routes/tools/json-unescape')),
  'json-sort-keys': lazy(() => import('./routes/tools/json-sort-keys')),
  'json-flatten': lazy(() => import('./routes/tools/json-flatten')),
  'json-unflatten': lazy(() => import('./routes/tools/json-unflatten')),
  'yaml-json': lazy(() => import('./routes/tools/yaml-json')),
  'json-path': lazy(() => import('./routes/tools/json-path')),
  'json-schema': lazy(() => import('./routes/tools/json-schema')),
  'json-to-typescript': lazy(() => import('./routes/tools/json-to-typescript')),
  'json-diff': lazy(() => import('./routes/tools/json-diff')),
  'json-to-csv': lazy(() => import('./routes/tools/json-to-csv')),
  'json-viewer': lazy(() => import('./routes/tools/json-viewer')),
  'csv-to-json': lazy(() => import('./routes/tools/csv-to-json')),
  'csv-formatter': lazy(() => import('./routes/tools/csv-formatter')),
  'csv-validator': lazy(() => import('./routes/tools/csv-validator')),
  'csv-delimiter-converter': lazy(() => import('./routes/tools/csv-delimiter-converter')),
  'csv-to-tsv': lazy(() => import('./routes/tools/csv-to-tsv')),
  'tsv-to-csv': lazy(() => import('./routes/tools/tsv-to-csv')),
  'csv-merge-columns': lazy(() => import('./routes/tools/csv-merge-columns')),
  'csv-split-column': lazy(() => import('./routes/tools/csv-split-column')),
  'mock-csv': lazy(() => import('./routes/tools/mock-csv')),
  'csv-analyzer': lazy(() => import('./routes/tools/csv-analyzer')),
  'csv-chart': lazy(() => import('./routes/tools/csv-chart')),
  'csv-cleaner': lazy(() => import('./routes/tools/csv-cleaner')),
  'csv-duplicates': lazy(() => import('./routes/tools/csv-duplicates')),
  'csv-missing': lazy(() => import('./routes/tools/csv-missing')),
  'csv-sort-filter': lazy(() => import('./routes/tools/csv-sort-filter')),
  'statistics-calculator': lazy(() => import('./routes/tools/statistics-calculator')),
  'standard-deviation': lazy(() => import('./routes/tools/standard-deviation')),
  'percentile-calculator': lazy(() => import('./routes/tools/percentile-calculator')),
  'regex-match-extractor': lazy(() => import('./routes/tools/regex-match-extractor')),
  'regex-splitter': lazy(() => import('./routes/tools/regex-splitter')),
  'mock-data-generator': lazy(() => import('./routes/tools/mock-data-generator')),
  'password-generator': lazy(() => import('./routes/tools/password-generator')),
  'passphrase-generator': lazy(() => import('./routes/tools/passphrase-generator')),
  'pin-generator': lazy(() => import('./routes/tools/pin-generator')),
  'encrypt-text': lazy(() => import('./routes/tools/encrypt-text')),
  'cpc-calculator': lazy(() => import('./routes/tools/cpc-calculator')),
  'cpm-calculator': lazy(() => import('./routes/tools/cpm-calculator')),
  'ctr-calculator': lazy(() => import('./routes/tools/ctr-calculator')),
  'roas-calculator': lazy(() => import('./routes/tools/roas-calculator')),
  'conversion-rate': lazy(() => import('./routes/tools/conversion-rate')),
  'utm-builder': lazy(() => import('./routes/tools/utm-builder')),
  'markup-calculator': lazy(() => import('./routes/tools/markup-calculator')),
  'profit-margin': lazy(() => import('./routes/tools/profit-margin')),
  'break-even-calculator': lazy(() => import('./routes/tools/break-even-calculator')),
  'commission-calculator': lazy(() => import('./routes/tools/commission-calculator')),
  'revenue-calculator': lazy(() => import('./routes/tools/revenue-calculator')),
  'mortgage-calculator': lazy(() => import('./routes/tools/mortgage-calculator')),
  'simple-interest': lazy(() => import('./routes/tools/simple-interest')),
  'roi-calculator': lazy(() => import('./routes/tools/roi-calculator')),
  'salary-calculator': lazy(() => import('./routes/tools/salary-calculator')),
  'freelance-rate-calculator': lazy(() => import('./routes/tools/freelance-rate-calculator')),
  'vat-calculator': lazy(() => import('./routes/tools/vat-calculator')),
  'amount-in-words': lazy(() => import('./routes/tools/amount-in-words')),
  'octal-converter': lazy(() => import('./routes/tools/octal-converter')),
  'browser-info': lazy(() => import('./routes/tools/browser-info')),
  'length-converter': lazy(() => import('./routes/tools/length-converter')),
  'weight-converter': lazy(() => import('./routes/tools/weight-converter')),
  'temperature-converter': lazy(() => import('./routes/tools/temperature-converter')),
  'volume-converter': lazy(() => import('./routes/tools/volume-converter')),
  'area-converter': lazy(() => import('./routes/tools/area-converter')),
  'speed-converter': lazy(() => import('./routes/tools/speed-converter')),
  'bytes-converter': lazy(() => import('./routes/tools/bytes-converter')),
  'unit-converter': lazy(() => import('./routes/tools/unit-converter')),
  'resolution-calculator': lazy(() => import('./routes/tools/resolution-calculator')),
  'pace-calculator': lazy(() => import('./routes/tools/pace-calculator')),
  'average-calculator': lazy(() => import('./routes/tools/average-calculator')),
  'weighted-average': lazy(() => import('./routes/tools/weighted-average')),
  'exponent-calculator': lazy(() => import('./routes/tools/exponent-calculator')),
  'factorial-calculator': lazy(() => import('./routes/tools/factorial-calculator')),
  'logarithm-calculator': lazy(() => import('./routes/tools/logarithm-calculator')),
  'modulo-calculator': lazy(() => import('./routes/tools/modulo-calculator')),
  'prime-checker': lazy(() => import('./routes/tools/prime-checker')),
  'gcd-lcm': lazy(() => import('./routes/tools/gcd-lcm')),
  'fraction-calculator': lazy(() => import('./routes/tools/fraction-calculator')),
  'proportion-calculator': lazy(() => import('./routes/tools/proportion-calculator')),
  'ratio-calculator': lazy(() => import('./routes/tools/ratio-calculator')),
  'quadratic-solver': lazy(() => import('./routes/tools/quadratic-solver')),
  'roman-numerals': lazy(() => import('./routes/tools/roman-numerals')),
  'scientific-calculator': lazy(() => import('./routes/tools/scientific-calculator')),
  'number-to-words': lazy(() => import('./routes/tools/number-to-words')),
  'dice-roller': lazy(() => import('./routes/tools/dice-roller')),
  'random-number': lazy(() => import('./routes/tools/random-number')),
  'random-picker': lazy(() => import('./routes/tools/random-picker')),
  'random-name': lazy(() => import('./routes/tools/random-name')),
  'random-color': lazy(() => import('./routes/tools/random-color')),
  'percentage-calculator': lazy(() => import('./routes/tools/percentage-calculator')),
  'percentage-change': lazy(() => import('./routes/tools/percentage-change')),
  'discount-calculator': lazy(() => import('./routes/tools/discount-calculator')),
  'tip-calculator': lazy(() => import('./routes/tools/tip-calculator')),
  'split-bill': lazy(() => import('./routes/tools/split-bill')),
  'unit-price': lazy(() => import('./routes/tools/unit-price')),
  'bmi-calculator': lazy(() => import('./routes/tools/bmi-calculator')),
  'calorie-calculator': lazy(() => import('./routes/tools/calorie-calculator')),
  'cagr-calculator': lazy(() => import('./routes/tools/cagr-calculator')),
  'inflation-calculator': lazy(() => import('./routes/tools/inflation-calculator')),
  'rule-of-72': lazy(() => import('./routes/tools/rule-of-72')),
  'savings-goal': lazy(() => import('./routes/tools/savings-goal')),
  'sip-calculator': lazy(() => import('./routes/tools/sip-calculator')),
  'fuel-cost-calculator': lazy(() => import('./routes/tools/fuel-cost-calculator')),
  'electricity-cost-calculator': lazy(() => import('./routes/tools/electricity-cost-calculator')),
  'date-difference': lazy(() => import('./routes/tools/date-difference')),
  'add-days': lazy(() => import('./routes/tools/add-days')),
  'age-calculator': lazy(() => import('./routes/tools/age-calculator')),
  'working-days': lazy(() => import('./routes/tools/working-days')),
  'week-number': lazy(() => import('./routes/tools/week-number')),
  'duration-calculator': lazy(() => import('./routes/tools/duration-calculator')),
  'time-calculator': lazy(() => import('./routes/tools/time-calculator')),
  'iso-8601-formatter': lazy(() => import('./routes/tools/iso-8601-formatter')),
  'relative-time': lazy(() => import('./routes/tools/relative-time')),
  'countdown-timer': lazy(() => import('./routes/tools/countdown-timer')),
  'timer': lazy(() => import('./routes/tools/timer')),
  'stopwatch': lazy(() => import('./routes/tools/stopwatch')),
  'pomodoro-timer': lazy(() => import('./routes/tools/pomodoro-timer')),
  'bold-text-generator': lazy(() => import('./routes/tools/bold-text-generator')),
  'italic-text-generator': lazy(() => import('./routes/tools/italic-text-generator')),
  'cursive-text-generator': lazy(() => import('./routes/tools/cursive-text-generator')),
  'fancy-text-generator': lazy(() => import('./routes/tools/fancy-text-generator')),
  'bubble-text': lazy(() => import('./routes/tools/bubble-text')),
  'small-caps-text': lazy(() => import('./routes/tools/small-caps-text')),
  'strikethrough-text': lazy(() => import('./routes/tools/strikethrough-text')),
  'upside-down-text': lazy(() => import('./routes/tools/upside-down-text')),
  'extract-hashtags': lazy(() => import('./routes/tools/extract-hashtags')),
  'extract-mentions': lazy(() => import('./routes/tools/extract-mentions')),
  'hashtag-formatter': lazy(() => import('./routes/tools/hashtag-formatter')),
  'caption-formatter': lazy(() => import('./routes/tools/caption-formatter')),
  'social-character-counter': lazy(() => import('./routes/tools/social-character-counter')),
  'thread-splitter': lazy(() => import('./routes/tools/thread-splitter')),
  'css-shadow': lazy(() => import('./routes/tools/css-shadow')),
  'text-shadow-generator': lazy(() => import('./routes/tools/text-shadow-generator')),
  'border-radius': lazy(() => import('./routes/tools/border-radius')),
  'glassmorphism-generator': lazy(() => import('./routes/tools/glassmorphism-generator')),
  'neumorphism-generator': lazy(() => import('./routes/tools/neumorphism-generator')),
  'neo-brutalism-generator': lazy(() => import('./routes/tools/neo-brutalism-generator')),
  'css-button-generator': lazy(() => import('./routes/tools/css-button-generator')),
  'px-to-rem': lazy(() => import('./routes/tools/px-to-rem')),
  'clamp-generator': lazy(() => import('./routes/tools/clamp-generator')),
  'type-scale': lazy(() => import('./routes/tools/type-scale')),
  'viewport-calculator': lazy(() => import('./routes/tools/viewport-calculator')),
  'spacing-calculator': lazy(() => import('./routes/tools/spacing-calculator')),
  'grid-calculator': lazy(() => import('./routes/tools/grid-calculator')),
  'golden-ratio': lazy(() => import('./routes/tools/golden-ratio')),
  'aspect-ratio': lazy(() => import('./routes/tools/aspect-ratio')),
  'dpi-calculator': lazy(() => import('./routes/tools/dpi-calculator')),
  'contrast-checker': lazy(() => import('./routes/tools/contrast-checker')),
  'palette-generator': lazy(() => import('./routes/tools/palette-generator')),
  'lorem-ipsum': lazy(() => import('./routes/tools/lorem-ipsum')),
  'css-formatter': lazy(() => import('./routes/tools/css-formatter')),
  'css-pattern-generator': lazy(() => import('./routes/tools/css-pattern-generator')),
  'css-blob-generator': lazy(() => import('./routes/tools/css-blob-generator')),
  'background-generator': lazy(() => import('./routes/tools/background-generator')),
  'qr-generator': lazy(() => import('./routes/tools/qr-generator')),
  'wifi-qr': lazy(() => import('./routes/tools/wifi-qr')),
  'vcard-qr': lazy(() => import('./routes/tools/vcard-qr')),
  'qr-scanner': lazy(() => import('./routes/tools/qr-scanner')),
  'barcode-generator': lazy(() => import('./routes/tools/barcode-generator')),
  'ean-barcode': lazy(() => import('./routes/tools/ean-barcode')),
  'upc-barcode': lazy(() => import('./routes/tools/upc-barcode')),
  'invoice-generator': lazy(() => import('./routes/tools/invoice-generator')),
  'quote-generator': lazy(() => import('./routes/tools/quote-generator')),
  'proforma-invoice': lazy(() => import('./routes/tools/proforma-invoice')),
  'receipt-generator': lazy(() => import('./routes/tools/receipt-generator')),
  'bill-generator': lazy(() => import('./routes/tools/bill-generator')),
  'credit-note': lazy(() => import('./routes/tools/credit-note')),
  'encrypt-file': lazy(() => import('./routes/tools/encrypt-file')),
  'file-size-analyzer': lazy(() => import('./routes/tools/file-size-analyzer')),
  'duplicate-files': lazy(() => import('./routes/tools/duplicate-files')),
  'file-compare': lazy(() => import('./routes/tools/file-compare')),
  'zip-tool': lazy(() => import('./routes/tools/zip-tool')),
  'zip-create': lazy(() => import('./routes/tools/zip-create')),
  'exif-viewer': lazy(() => import('./routes/tools/exif-viewer')),
  'text-redactor': lazy(() => import('./routes/tools/text-redactor')),
  'packing-slip': lazy(() => import('./routes/tools/packing-slip')),
  'purchase-order': lazy(() => import('./routes/tools/purchase-order')),
  'expense-report': lazy(() => import('./routes/tools/expense-report')),
  'invoice-hours': lazy(() => import('./routes/tools/invoice-hours')),
  'grayscale-image': lazy(() => import('./routes/tools/grayscale-image')),
  'sepia-filter': lazy(() => import('./routes/tools/sepia-filter')),
  'invert-image': lazy(() => import('./routes/tools/invert-image')),
  'blur-image': lazy(() => import('./routes/tools/blur-image')),
  'sharpen-image': lazy(() => import('./routes/tools/sharpen-image')),
  'posterize-image': lazy(() => import('./routes/tools/posterize-image')),
  'threshold-image': lazy(() => import('./routes/tools/threshold-image')),
  'image-flip': lazy(() => import('./routes/tools/image-flip')),
  'image-rotate': lazy(() => import('./routes/tools/image-rotate')),
  'rounded-corners': lazy(() => import('./routes/tools/rounded-corners')),
  'circle-crop': lazy(() => import('./routes/tools/circle-crop')),
  'image-border': lazy(() => import('./routes/tools/image-border')),
  'image-split': lazy(() => import('./routes/tools/image-split')),
  'image-combine': lazy(() => import('./routes/tools/image-combine')),
  'image-dimensions': lazy(() => import('./routes/tools/image-dimensions')),
  'image-compare': lazy(() => import('./routes/tools/image-compare')),
  'image-viewer': lazy(() => import('./routes/tools/image-viewer')),
  'image-to-ascii': lazy(() => import('./routes/tools/image-to-ascii')),
  'image-redact': lazy(() => import('./routes/tools/image-redact')),
  'image-to-ico': lazy(() => import('./routes/tools/image-to-ico')),
  'webcam-photo': lazy(() => import('./routes/tools/webcam-photo')),
  'meme-generator': lazy(() => import('./routes/tools/meme-generator')),
  'solarize-image': lazy(() => import('./routes/tools/solarize-image')),
  'gamma-correction': lazy(() => import('./routes/tools/gamma-correction')),
  'hue-shift': lazy(() => import('./routes/tools/hue-shift')),
  'vignette-effect': lazy(() => import('./routes/tools/vignette-effect')),
  'duotone-generator': lazy(() => import('./routes/tools/duotone-generator')),
  'colorize-image': lazy(() => import('./routes/tools/colorize-image')),
  'image-color-blindness': lazy(() => import('./routes/tools/image-color-blindness')),
  'emboss-image': lazy(() => import('./routes/tools/emboss-image')),
  'edge-detection': lazy(() => import('./routes/tools/edge-detection')),
  'film-grain': lazy(() => import('./routes/tools/film-grain')),
  'image-pixelate': lazy(() => import('./routes/tools/image-pixelate')),
  'halftone-generator': lazy(() => import('./routes/tools/halftone-generator')),
  'photo-to-sketch': lazy(() => import('./routes/tools/photo-to-sketch')),
  'image-effects': lazy(() => import('./routes/tools/image-effects')),
  'pdf-delete-pages': lazy(() => import('./routes/tools/pdf-delete-pages')),
  'pdf-extract': lazy(() => import('./routes/tools/pdf-extract')),
  'pdf-extract-odd-even': lazy(() => import('./routes/tools/pdf-extract-odd-even')),
  'pdf-reorder': lazy(() => import('./routes/tools/pdf-reorder')),
  'pdf-rotate': lazy(() => import('./routes/tools/pdf-rotate')),
  'pdf-reverse': lazy(() => import('./routes/tools/pdf-reverse')),
  'pdf-duplicate': lazy(() => import('./routes/tools/pdf-duplicate')),
  'pdf-interleave': lazy(() => import('./routes/tools/pdf-interleave')),
  'pdf-delete-blank': lazy(() => import('./routes/tools/pdf-delete-blank')),
  'pdf-page-numbers': lazy(() => import('./routes/tools/pdf-page-numbers')),
  'pdf-bates': lazy(() => import('./routes/tools/pdf-bates')),
  'pdf-header-footer': lazy(() => import('./routes/tools/pdf-header-footer')),
  'pdf-add-date': lazy(() => import('./routes/tools/pdf-add-date')),
  'pdf-watermark': lazy(() => import('./routes/tools/pdf-watermark')),
  'pdf-margins': lazy(() => import('./routes/tools/pdf-margins')),
  'pdf-resize': lazy(() => import('./routes/tools/pdf-resize')),
  'pdf-crop': lazy(() => import('./routes/tools/pdf-crop')),
  'pdf-n-up': lazy(() => import('./routes/tools/pdf-n-up')),
  'pdf-booklet': lazy(() => import('./routes/tools/pdf-booklet')),
  'pdf-inspector': lazy(() => import('./routes/tools/pdf-inspector')),
  'pdf-page-counter': lazy(() => import('./routes/tools/pdf-page-counter')),
  'pdf-page-dimensions': lazy(() => import('./routes/tools/pdf-page-dimensions')),
  'pdf-fonts': lazy(() => import('./routes/tools/pdf-fonts')),
  'pdf-attachments': lazy(() => import('./routes/tools/pdf-attachments')),
  'pdf-version': lazy(() => import('./routes/tools/pdf-version')),
  'pdf-color-space': lazy(() => import('./routes/tools/pdf-color-space')),
  'pdf-size-analyzer': lazy(() => import('./routes/tools/pdf-size-analyzer')),
  'pdf-word-counter': lazy(() => import('./routes/tools/pdf-word-counter')),
  'pdf-remove-metadata': lazy(() => import('./routes/tools/pdf-remove-metadata')),
  'pdf-flatten': lazy(() => import('./routes/tools/pdf-flatten')),
  'pdf-viewer': lazy(() => import('./routes/tools/pdf-viewer')),
  'pdf-presentation': lazy(() => import('./routes/tools/pdf-presentation')),
  'pdf-screenshot': lazy(() => import('./routes/tools/pdf-screenshot')),
  'pdf-compare': lazy(() => import('./routes/tools/pdf-compare')),
  'pdf-to-html': lazy(() => import('./routes/tools/pdf-to-html')),
  'pdf-to-webp': lazy(() => import('./routes/tools/pdf-to-webp')),
  'text-to-pdf': lazy(() => import('./routes/tools/text-to-pdf')),
  'pdf-sign': lazy(() => import('./routes/tools/pdf-sign')),
  'pdf-annotate': lazy(() => import('./routes/tools/pdf-annotate')),
  'pdf-editor': lazy(() => import('./routes/tools/pdf-editor')),
  'audio-converter': lazy(() => import('./routes/tools/audio-converter')),
  'audio-trimmer': lazy(() => import('./routes/tools/audio-trimmer')),
  'audio-volume': lazy(() => import('./routes/tools/audio-volume')),
  'normalize-audio': lazy(() => import('./routes/tools/normalize-audio')),
  'audio-fade': lazy(() => import('./routes/tools/audio-fade')),
  'reverse-audio': lazy(() => import('./routes/tools/reverse-audio')),
  'stereo-to-mono': lazy(() => import('./routes/tools/stereo-to-mono')),
  'audio-speed': lazy(() => import('./routes/tools/audio-speed')),
  'audio-tempo': lazy(() => import('./routes/tools/audio-tempo')),
  'audio-pitch': lazy(() => import('./routes/tools/audio-pitch')),
  'remove-silence': lazy(() => import('./routes/tools/remove-silence')),
  'audio-joiner': lazy(() => import('./routes/tools/audio-joiner')),
  'audio-inspector': lazy(() => import('./routes/tools/audio-inspector')),
  'audio-waveform': lazy(() => import('./routes/tools/audio-waveform')),
  'audio-spectrogram': lazy(() => import('./routes/tools/audio-spectrogram')),
  'tone-generator': lazy(() => import('./routes/tools/tone-generator')),
  'frequency-sweep': lazy(() => import('./routes/tools/frequency-sweep')),
  'dtmf-generator': lazy(() => import('./routes/tools/dtmf-generator')),
  'binaural-beats': lazy(() => import('./routes/tools/binaural-beats')),
  'noise-generator': lazy(() => import('./routes/tools/noise-generator')),
  'metronome': lazy(() => import('./routes/tools/metronome')),
  'video-inspector': lazy(() => import('./routes/tools/video-inspector')),
  'video-converter': lazy(() => import('./routes/tools/video-converter')),
  'video-rotate': lazy(() => import('./routes/tools/video-rotate')),
  'video-resize': lazy(() => import('./routes/tools/video-resize')),
  'video-crop': lazy(() => import('./routes/tools/video-crop')),
  'video-thumbnails': lazy(() => import('./routes/tools/video-thumbnails')),
  'gif-maker': lazy(() => import('./routes/tools/gif-maker')),
  'gif-frames': lazy(() => import('./routes/tools/gif-frames')),
  'voice-recorder': lazy(() => import('./routes/tools/voice-recorder')),
  'webcam-recorder': lazy(() => import('./routes/tools/webcam-recorder')),
  'screen-recorder': lazy(() => import('./routes/tools/screen-recorder')),
  'og-image-maker': lazy(() => import('./routes/tools/og-image-maker')),
  'instagram-post-image': lazy(() => import('./routes/tools/instagram-post-image')),
  'instagram-story-image': lazy(() => import('./routes/tools/instagram-story-image')),
  'linkedin-banner-image': lazy(() => import('./routes/tools/linkedin-banner-image')),
  'linkedin-post-image': lazy(() => import('./routes/tools/linkedin-post-image')),
  'x-header-image': lazy(() => import('./routes/tools/x-header-image')),
  'x-post-image': lazy(() => import('./routes/tools/x-post-image')),
  'youtube-banner-image': lazy(() => import('./routes/tools/youtube-banner-image')),
  'youtube-thumbnail-image': lazy(() => import('./routes/tools/youtube-thumbnail-image')),
  'social-image-maker': lazy(() => import('./routes/tools/social-image-maker')),
  'social-image-resizer': lazy(() => import('./routes/tools/social-image-resizer')),
  'profile-picture-maker': lazy(() => import('./routes/tools/profile-picture-maker')),
  'browser-mockup': lazy(() => import('./routes/tools/browser-mockup')),
  'macos-window-frame': lazy(() => import('./routes/tools/macos-window-frame')),
  'windows-window-frame': lazy(() => import('./routes/tools/windows-window-frame')),
  'laptop-mockup': lazy(() => import('./routes/tools/laptop-mockup')),
  'phone-mockup': lazy(() => import('./routes/tools/phone-mockup')),
  'add-text-to-image': lazy(() => import('./routes/tools/add-text-to-image')),
  'add-caption': lazy(() => import('./routes/tools/add-caption')),
  'code-to-image': lazy(() => import('./routes/tools/code-to-image')),
  'batch-images': lazy(() => import('./routes/tools/batch-images')),
  'batch-resize': lazy(() => import('./routes/tools/batch-resize')),
  'batch-crop': lazy(() => import('./routes/tools/batch-crop')),
  'image-transform': lazy(() => import('./routes/tools/image-transform')),
  'contact-sheet': lazy(() => import('./routes/tools/contact-sheet')),
  'remove-background': lazy(() => import('./routes/tools/remove-background')),
  'green-screen-remover': lazy(() => import('./routes/tools/green-screen-remover')),
  'signature-extractor': lazy(() => import('./routes/tools/signature-extractor')),
  'pdf-images': lazy(() => import('./routes/tools/pdf-images')),
  'favicon-generator': lazy(() => import('./routes/tools/favicon-generator')),
  'text-favicon': lazy(() => import('./routes/tools/text-favicon')),
  'app-icon-generator': lazy(() => import('./routes/tools/app-icon-generator')),
  'placeholder-image': lazy(() => import('./routes/tools/placeholder-image')),
  'noise-texture-generator': lazy(() => import('./routes/tools/noise-texture-generator')),
  'sprite-sheet-generator': lazy(() => import('./routes/tools/sprite-sheet-generator')),
  'svg-tools': lazy(() => import('./routes/tools/svg-tools')),
  'svg-inspector': lazy(() => import('./routes/tools/svg-inspector')),
  'svg-optimizer': lazy(() => import('./routes/tools/svg-optimizer')),
  'svg-to-png': lazy(() => import('./routes/tools/svg-to-png')),
  'font-inspector': lazy(() => import('./routes/tools/font-inspector')),
  'font-pairing': lazy(() => import('./routes/tools/font-pairing')),
  'pdf-restrict': lazy(() => import('./routes/tools/pdf-restrict')),
  'docx-to-pdf': lazy(() => import('./routes/tools/docx-to-pdf')),
  'har-sanitizer': lazy(() => import('./routes/tools/har-sanitizer')),
  'website-dark-mode': lazy(() => import('./routes/tools/website-dark-mode')),
  'compress-pdf-to-50kb': lazy(() => import('./routes/tools/compress-pdf-to-50kb')),
  'compress-pdf-to-100kb': lazy(() => import('./routes/tools/compress-pdf-to-100kb')),
  'compress-pdf-to-200kb': lazy(() => import('./routes/tools/compress-pdf-to-200kb')),
  'compress-pdf-to-500kb': lazy(() => import('./routes/tools/compress-pdf-to-500kb')),
  'unlock-pdf': lazy(() => import('./routes/tools/unlock-pdf')),
  'jpg-to-pdf-under-100kb': lazy(() => import('./routes/tools/jpg-to-pdf-under-100kb')),
  'signature-resizer': lazy(() => import('./routes/tools/signature-resizer')),
  'bulk-qr-generator': lazy(() => import('./routes/tools/bulk-qr-generator')),
  'har-viewer': lazy(() => import('./routes/tools/har-viewer')),
  'gamepad-tester': lazy(() => import('./routes/tools/gamepad-tester')),
  'stick-drift-test': lazy(() => import('./routes/tools/stick-drift-test')),
  'refresh-rate-test': lazy(() => import('./routes/tools/refresh-rate-test')),
  'reaction-time-test': lazy(() => import('./routes/tools/reaction-time-test')),
  'cps-test': lazy(() => import('./routes/tools/cps-test')),
  'dead-pixel-test': lazy(() => import('./routes/tools/dead-pixel-test')),
  'speaker-test': lazy(() => import('./routes/tools/speaker-test')),
  'bionic-reading': lazy(() => import('./routes/tools/bionic-reading')),
  'speed-reader': lazy(() => import('./routes/tools/speed-reader')),
  'typing-test': lazy(() => import('./routes/tools/typing-test')),
  'bcrypt-generator': lazy(() => import('./routes/tools/bcrypt-generator')),
  'javascript-minifier': lazy(() => import('./routes/tools/javascript-minifier')),
  'javascript-formatter': lazy(() => import('./routes/tools/javascript-formatter')),
  'sorting-visualizer': lazy(() => import('./routes/tools/sorting-visualizer')),
  'cubic-bezier': lazy(() => import('./routes/tools/cubic-bezier')),
  'clip-path-generator': lazy(() => import('./routes/tools/clip-path-generator')),
  'css-triangle': lazy(() => import('./routes/tools/css-triangle')),
  'css-loader-generator': lazy(() => import('./routes/tools/css-loader-generator')),
  'css-switch-generator': lazy(() => import('./routes/tools/css-switch-generator')),
  'css-checkbox-generator': lazy(() => import('./routes/tools/css-checkbox-generator')),
  'glitch-text-generator': lazy(() => import('./routes/tools/glitch-text-generator')),
  'color-shades': lazy(() => import('./routes/tools/color-shades')),
  'color-mixer': lazy(() => import('./routes/tools/color-mixer')),
  'image-dithering': lazy(() => import('./routes/tools/image-dithering')),
  'pixel-sorting': lazy(() => import('./routes/tools/pixel-sorting')),
  'fisheye-filter': lazy(() => import('./routes/tools/fisheye-filter')),
  'photo-date-stamp': lazy(() => import('./routes/tools/photo-date-stamp')),
  'average-color': lazy(() => import('./routes/tools/average-color')),
  'ringtone-maker': lazy(() => import('./routes/tools/ringtone-maker')),
  'mp3-to-m4r': lazy(() => import('./routes/tools/mp3-to-m4r')),
  'audio-to-video': lazy(() => import('./routes/tools/audio-to-video')),
  'movie-barcode': lazy(() => import('./routes/tools/movie-barcode')),
  'video-to-ascii': lazy(() => import('./routes/tools/video-to-ascii')),
  'spotify-wrapped': lazy(() => import('./routes/tools/spotify-wrapped')),
  'netflix-wrapped': lazy(() => import('./routes/tools/netflix-wrapped')),
  'youtube-wrapped': lazy(() => import('./routes/tools/youtube-wrapped')),
  'instagram-unfollowers': lazy(() => import('./routes/tools/instagram-unfollowers')),
  'live-photo-to-video': lazy(() => import('./routes/tools/live-photo-to-video')),
  'live-photo-to-gif': lazy(() => import('./routes/tools/live-photo-to-gif')),
  'motion-photo-to-video': lazy(() => import('./routes/tools/motion-photo-to-video')),
  'thumb-impression-resizer': lazy(() => import('./routes/tools/thumb-impression-resizer')),
  'maps-timeline-viewer': lazy(() => import('./routes/tools/maps-timeline-viewer')),
  about: lazy(() => import('./routes/about')),
  privacy: lazy(() => import('./routes/privacy')),
  terms: lazy(() => import('./routes/terms')),
  build: lazy(() => import('./routes/build')),
  // Every `build/<tool>` route shares one component, which resolves the tool
  // from the path. Spread last so the generated keys cannot be shadowed.
  ...(Object.fromEntries(
    BUILD_GUIDE_TOOLS.map((tool) => [`build/${tool}`, BuildGuidePage]),
  ) as unknown as Record<BuildKey, Component>),
  // Every category hub shares one component, which resolves the category from
  // the path, exactly as the build guides do.
  ...(Object.fromEntries(
    CATEGORIES.map((c) => [categoryRouteKey(c), CategoryHub]),
  ) as unknown as Record<CategoryKey, Component>),
};

const NotFound = lazy(() => import('./routes/not-found'));

const root = document.getElementById('root');
if (!root) throw new Error('#root not found');

/**
 * Every route in every shipped locale.
 *
 * Generated from the route table rather than listed by hand: a locale or a tool
 * is added in one place and the router, the prerenderer, the sitemap and the
 * hreflang cluster all pick it up together, so they cannot drift apart.
 */
function routePaths(): { key: RouteKey; path: string }[] {
  const out: { key: RouteKey; path: string }[] = [];
  for (const key of ROUTE_KEYS) {
    if (!ROUTES[key].localized) {
      out.push({ key, path: pathFor(key, 'en') });
      continue;
    }
    for (const l of SHIPPED) out.push({ key, path: pathFor(key, l.code) });
  }
  return out;
}

async function start() {
  const locale = localeFromPath(window.location.pathname);
  const messages = await loadMessages(locale);

  // The page arrives with prerendered HTML inside #root (see src/prerender).
  // Solid's render() INSERTS into the container, so without clearing it first
  // the static copy and the rendered app would both be on the page.
  root!.replaceChildren();

  document.documentElement.lang = locale;
  document.documentElement.dir = getLocale(locale).dir;

  function Layout(props: ParentProps) {
    const location = useLocation();

    // The active locale is fixed for the lifetime of the DOCUMENT: its messages
    // were loaded once at boot, and <html lang>, the canonical and the hreflang
    // set all belong to it. Every in-app link is generated for the current
    // locale, so this should never trigger — but if a client-side navigation
    // ever lands on a URL belonging to a different locale, rendering would
    // silently continue in the old language at the new URL. Fetch the right
    // document instead.
    //
    // Unlocalized routes (the English-only Privacy Policy) are exempt: they are
    // shown inside whatever shell the visitor already has, so reading the policy
    // does not eject a Spanish visitor back into English.
    createEffect(() => {
      const hit = resolveRoute(location.pathname);
      if (!hit || !ROUTES[hit.key].localized || hit.locale === locale) return;
      window.location.assign(location.pathname + location.search + location.hash);
    });

    // Some routes depend on their own response headers: the code playgrounds'
    // frame-src policy, and the cross-origin isolation qpdf and threaded ffmpeg
    // need (core/document/own-document). Headers belong to the document, so a
    // client-side navigation into one would run without them, and one out of
    // it would carry them onto pages that may frame ads. Crossing that
    // boundary in either direction loads a real document.
    const bootKey = resolveRoute(window.location.pathname)?.key;
    createEffect(() => {
      const key = resolveRoute(location.pathname)?.key;
      if (key === bootKey || (!needsOwnDocument(key) && !needsOwnDocument(bootKey))) return;
      window.location.assign(location.pathname + location.search + location.hash);
    });

    /**
     * The stream timer's display window asks for the page WITHOUT the site
     * around it: it is opened to be window-captured into a broadcast, and a
     * header and footer in the capture defeat the point. It is the same route
     * as the control page, so the surface is chosen by the query rather than by
     * a second entry in the route table, which keeps it out of the sitemap and
     * the hreflang cluster where an unindexable capture surface has no place.
     */
    const bare = () => new URLSearchParams(location.search).get('display') === '1';

    return (
      <I18nProvider locale={locale} messages={messages}>
        <Show when={!bare()}><Header /></Show>
        {props.children}
        <Show when={!bare()}><Footer /></Show>
      </I18nProvider>
    );
  }

  render(
    () => (
      <Router root={Layout}>
        {/* Static list — solid-router reads Route children at setup, so this
            must be a plain array, not a reactive <For>. */}
        {routePaths().map((r) => (
          <Route path={r.path} component={COMPONENTS[r.key]} />
        ))}
        <Route path="*" component={NotFound} />
      </Router>
    ),
    root!,
  );
}

void start();

// Deliberately not awaited: analytics must never delay the page, and it decides
// for itself whether it is allowed to run at all (see lib/analytics).
void initAnalytics();
