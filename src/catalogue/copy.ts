/**
 * Every English-only tool's long copy, in one map.
 *
 * FOR THE PRERENDERER AND TESTS ONLY. Importing this from client code would
 * pull every tool's FAQ and article into that chunk; a tool page imports its
 * own ./<key>/copy.ts instead. Typed against the registry, so a tool with no
 * copy fails the typecheck.
 */
import type { EnglishToolKey } from './registry';
import type { ToolCopy } from './types';
import pdfToText from './pdf-to-text/copy';
import base64 from './base64/copy';
import urlEncoder from './url-encoder/copy';
import htmlEntities from './html-entities/copy';
import hexEncoder from './hex-encoder/copy';
import base32Encoder from './base32-encoder/copy';
import unicodeConverter from './unicode-converter/copy';
import compoundInterest from './compound-interest/copy';
import gradientGenerator from './gradient-generator/copy';
import subnetCalculator from './subnet-calculator/copy';
import cidrSplitter from './cidr-splitter/copy';
import ipRangeToCidr from './ip-range-to-cidr/copy';
import ipv6Calculator from './ipv6-calculator/copy';
import ipConverter from './ip-converter/copy';
import numberBaseConverter from './number-base-converter/copy';
import timestampConverter from './timestamp-converter/copy';
import cronHelper from './cron-helper/copy';
import semverCalculator from './semver-calculator/copy';
import chmodCalculator from './chmod-calculator/copy';
import urlParser from './url-parser/copy';
import queryStringParser from './query-string-parser/copy';
import queryStringBuilder from './query-string-builder/copy';
import userAgent from './user-agent/copy';
import mimeLookup from './mime-lookup/copy';
import httpStatus from './http-status/copy';
import httpHeadersReference from './http-headers-reference/copy';
import asciiTable from './ascii-table/copy';
import gitCommands from './git-commands/copy';
import regexLibrary from './regex-library/copy';
import hashGenerator from './hash-generator/copy';
import fileHash from './file-hash/copy';
import jwtDecoder from './jwt-decoder/copy';
import jwtGenerator from './jwt-generator/copy';
import totpGenerator from './totp-generator/copy';
import rsaKeyGenerator from './rsa-key-generator/copy';
import keyPairGenerator from './key-pair-generator/copy';
import sshKeyGenerator from './ssh-key-generator/copy';
import requestCodeGenerator from './request-code-generator/copy';
import curlConverter from './curl-converter/copy';
import httpClient from './http-client/copy';
import htmlPlayground from './html-playground/copy';
import javascriptPlayground from './javascript-playground/copy';
import htmlToPdf from './html-to-pdf/copy';
import uuidGenerator from './uuid-generator/copy';
import nanoidGenerator from './nanoid-generator/copy';
import randomString from './random-string/copy';
import mockJson from './mock-json/copy';
import gitignoreGenerator from './gitignore-generator/copy';
import gitBranchName from './git-branch-name/copy';
import conventionalCommit from './conventional-commit/copy';
import imageToBase64 from './image-to-base64/copy';
import loanCalculator from './loan-calculator/copy';
import regexTester from './regex-tester/copy';
import hexViewer from './hex-viewer/copy';
import sqlInsertGenerator from './sql-insert-generator/copy';
import cssMinifier from './css-minifier/copy';
import htmlMinifier from './html-minifier/copy';
import htmlFormatter from './html-formatter/copy';
import sqlFormatter from './sql-formatter/copy';
import sqlMinifier from './sql-minifier/copy';
import xmlFormatter from './xml-formatter/copy';
import xmlValidator from './xml-validator/copy';
import yamlFormatter from './yaml-formatter/copy';

import caseConverter from './case-converter/copy';
import slugGenerator from './slug-generator/copy';
import rot13 from './rot13/copy';
import morseCode from './morse-code/copy';
import regexEscape from './regex-escape/copy';
import whitespaceVisualizer from './whitespace-visualizer/copy';
import unicodeInspector from './unicode-inspector/copy';
import urlCleaner from './url-cleaner/copy';
import sqlInClause from './sql-in-clause/copy';
import diffChecker from './diff-checker/copy';
import wordCounter from './word-counter/copy';
import characterCounter from './character-counter/copy';
import sentenceCounter from './sentence-counter/copy';
import paragraphCounter from './paragraph-counter/copy';
import lineCounter from './line-counter/copy';
import readingTime from './reading-time/copy';
import textAnalyzer from './text-analyzer/copy';
import sortLines from './sort-lines/copy';
import removeDuplicateLines from './remove-duplicate-lines/copy';
import removeEmptyLines from './remove-empty-lines/copy';
import removeExtraSpaces from './remove-extra-spaces/copy';
import trimWhitespace from './trim-whitespace/copy';
import reverseLines from './reverse-lines/copy';
import shuffleLines from './shuffle-lines/copy';
import lineNumbers from './line-numbers/copy';
import textCleaner from './text-cleaner/copy';
import extractEmails from './extract-emails/copy';
import extractUrls from './extract-urls/copy';
import extractPhoneNumbers from './extract-phone-numbers/copy';
import extractNumbers from './extract-numbers/copy';
import findReplace from './find-replace/copy';
import duplicateWordFinder from './duplicate-word-finder/copy';
import repeatedPhraseFinder from './repeated-phrase-finder/copy';
import smartQuotes from './smart-quotes/copy';
import fancyToPlainText from './fancy-to-plain-text/copy';
import markdownPreview from './markdown-preview/copy';
import markdownToHtml from './markdown-to-html/copy';
import htmlToMarkdown from './html-to-markdown/copy';
import markdownToc from './markdown-toc/copy';
import markdownLinkExtractor from './markdown-link-extractor/copy';
import markdownFormatter from './markdown-formatter/copy';
import markdownDiff from './markdown-diff/copy';
import stripHtmlTags from './strip-html-tags/copy';
import markdownEditor from './markdown-editor/copy';
import binaryConverter from './binary-converter/copy';
import githubUrlParser from './github-url-parser/copy';
import jsonFormatter from './json-formatter/copy';
import jsonMinifier from './json-minifier/copy';
import jsonValidator from './json-validator/copy';
import jsonEscape from './json-escape/copy';
import jsonUnescape from './json-unescape/copy';
import jsonSortKeys from './json-sort-keys/copy';
import jsonFlatten from './json-flatten/copy';
import jsonUnflatten from './json-unflatten/copy';
import yamlJson from './yaml-json/copy';
import jsonPath from './json-path/copy';
import jsonSchema from './json-schema/copy';
import jsonToTypescript from './json-to-typescript/copy';
import jsonDiff from './json-diff/copy';
import jsonToCsv from './json-to-csv/copy';
import jsonViewer from './json-viewer/copy';
import csvToJson from './csv-to-json/copy';
import csvFormatter from './csv-formatter/copy';
import csvValidator from './csv-validator/copy';
import csvDelimiterConverter from './csv-delimiter-converter/copy';
import csvToTsv from './csv-to-tsv/copy';
import tsvToCsv from './tsv-to-csv/copy';
import csvMergeColumns from './csv-merge-columns/copy';
import csvSplitColumn from './csv-split-column/copy';
import mockCsv from './mock-csv/copy';
import csvAnalyzer from './csv-analyzer/copy';
import csvChart from './csv-chart/copy';
import csvCleaner from './csv-cleaner/copy';
import csvDuplicates from './csv-duplicates/copy';
import csvMissing from './csv-missing/copy';
import csvSortFilter from './csv-sort-filter/copy';
import statisticsCalculator from './statistics-calculator/copy';
import standardDeviation from './standard-deviation/copy';
import percentileCalculator from './percentile-calculator/copy';
import regexMatchExtractor from './regex-match-extractor/copy';
import regexSplitter from './regex-splitter/copy';
import mockDataGenerator from './mock-data-generator/copy';
import passwordGenerator from './password-generator/copy';
import passphraseGenerator from './passphrase-generator/copy';
import pinGenerator from './pin-generator/copy';
import encryptText from './encrypt-text/copy';
import cpcCalculator from './cpc-calculator/copy';
import cpmCalculator from './cpm-calculator/copy';
import ctrCalculator from './ctr-calculator/copy';
import roasCalculator from './roas-calculator/copy';
import conversionRate from './conversion-rate/copy';
import utmBuilder from './utm-builder/copy';
import markupCalculator from './markup-calculator/copy';
import profitMargin from './profit-margin/copy';
import breakEvenCalculator from './break-even-calculator/copy';
import commissionCalculator from './commission-calculator/copy';
import revenueCalculator from './revenue-calculator/copy';
import mortgageCalculator from './mortgage-calculator/copy';
import simpleInterest from './simple-interest/copy';
import roiCalculator from './roi-calculator/copy';
import salaryCalculator from './salary-calculator/copy';
import freelanceRateCalculator from './freelance-rate-calculator/copy';
import vatCalculator from './vat-calculator/copy';
import amountInWords from './amount-in-words/copy';
import octalConverter from './octal-converter/copy';
import browserInfo from './browser-info/copy';
import lengthConverter from './length-converter/copy';
import weightConverter from './weight-converter/copy';
import temperatureConverter from './temperature-converter/copy';
import volumeConverter from './volume-converter/copy';
import areaConverter from './area-converter/copy';
import speedConverter from './speed-converter/copy';
import bytesConverter from './bytes-converter/copy';
import unitConverter from './unit-converter/copy';
import resolutionCalculator from './resolution-calculator/copy';
import paceCalculator from './pace-calculator/copy';
import averageCalculator from './average-calculator/copy';
import weightedAverage from './weighted-average/copy';
import exponentCalculator from './exponent-calculator/copy';
import factorialCalculator from './factorial-calculator/copy';
import logarithmCalculator from './logarithm-calculator/copy';
import moduloCalculator from './modulo-calculator/copy';
import primeChecker from './prime-checker/copy';
import gcdLcm from './gcd-lcm/copy';
import fractionCalculator from './fraction-calculator/copy';
import proportionCalculator from './proportion-calculator/copy';
import ratioCalculator from './ratio-calculator/copy';
import quadraticSolver from './quadratic-solver/copy';
import romanNumerals from './roman-numerals/copy';
import scientificCalculator from './scientific-calculator/copy';
import numberToWords from './number-to-words/copy';
import diceRoller from './dice-roller/copy';
import randomNumber from './random-number/copy';
import randomPicker from './random-picker/copy';
import randomName from './random-name/copy';
import randomColor from './random-color/copy';
import percentageCalculator from './percentage-calculator/copy';
import percentageChange from './percentage-change/copy';
import discountCalculator from './discount-calculator/copy';
import tipCalculator from './tip-calculator/copy';
import splitBill from './split-bill/copy';
import unitPrice from './unit-price/copy';
import bmiCalculator from './bmi-calculator/copy';
import calorieCalculator from './calorie-calculator/copy';
import cagrCalculator from './cagr-calculator/copy';
import inflationCalculator from './inflation-calculator/copy';
import ruleOf72 from './rule-of-72/copy';
import savingsGoal from './savings-goal/copy';
import sipCalculator from './sip-calculator/copy';
import fuelCostCalculator from './fuel-cost-calculator/copy';
import electricityCostCalculator from './electricity-cost-calculator/copy';
import dateDifference from './date-difference/copy';
import addDays from './add-days/copy';
import ageCalculator from './age-calculator/copy';
import workingDays from './working-days/copy';
import weekNumber from './week-number/copy';
import durationCalculator from './duration-calculator/copy';
import timeCalculator from './time-calculator/copy';
import iso8601Formatter from './iso-8601-formatter/copy';
import relativeTime from './relative-time/copy';
import countdownTimer from './countdown-timer/copy';
import timer from './timer/copy';
import stopwatch from './stopwatch/copy';
import pomodoroTimer from './pomodoro-timer/copy';
import boldTextGenerator from './bold-text-generator/copy';
import italicTextGenerator from './italic-text-generator/copy';
import cursiveTextGenerator from './cursive-text-generator/copy';
import fancyTextGenerator from './fancy-text-generator/copy';
import bubbleText from './bubble-text/copy';
import smallCapsText from './small-caps-text/copy';
import strikethroughText from './strikethrough-text/copy';
import upsideDownText from './upside-down-text/copy';
import extractHashtags from './extract-hashtags/copy';
import extractMentions from './extract-mentions/copy';
import hashtagFormatter from './hashtag-formatter/copy';
import captionFormatter from './caption-formatter/copy';
import socialCharacterCounter from './social-character-counter/copy';
import threadSplitter from './thread-splitter/copy';
import cssShadow from './css-shadow/copy';
import textShadowGenerator from './text-shadow-generator/copy';
import borderRadius from './border-radius/copy';
import glassmorphismGenerator from './glassmorphism-generator/copy';
import neumorphismGenerator from './neumorphism-generator/copy';
import neoBrutalismGenerator from './neo-brutalism-generator/copy';
import cssButtonGenerator from './css-button-generator/copy';
import pxToRem from './px-to-rem/copy';
import clampGenerator from './clamp-generator/copy';
import typeScale from './type-scale/copy';
import viewportCalculator from './viewport-calculator/copy';
import spacingCalculator from './spacing-calculator/copy';
import gridCalculator from './grid-calculator/copy';
import goldenRatio from './golden-ratio/copy';
import aspectRatio from './aspect-ratio/copy';
import dpiCalculator from './dpi-calculator/copy';
import contrastChecker from './contrast-checker/copy';
import paletteGenerator from './palette-generator/copy';
import loremIpsum from './lorem-ipsum/copy';
import cssFormatter from './css-formatter/copy';
import cssPatternGenerator from './css-pattern-generator/copy';
import cssBlobGenerator from './css-blob-generator/copy';
import backgroundGenerator from './background-generator/copy';
import qrGenerator from './qr-generator/copy';
import wifiQr from './wifi-qr/copy';
import vcardQr from './vcard-qr/copy';
import qrScanner from './qr-scanner/copy';
import barcodeGenerator from './barcode-generator/copy';
import eanBarcode from './ean-barcode/copy';
import upcBarcode from './upc-barcode/copy';
import invoiceGenerator from './invoice-generator/copy';
import quoteGenerator from './quote-generator/copy';
import proformaInvoice from './proforma-invoice/copy';
import receiptGenerator from './receipt-generator/copy';
import billGenerator from './bill-generator/copy';
import creditNote from './credit-note/copy';
import encryptFile from './encrypt-file/copy';
import fileSizeAnalyzer from './file-size-analyzer/copy';
import duplicateFiles from './duplicate-files/copy';
import fileCompare from './file-compare/copy';
import zipTool from './zip-tool/copy';
import zipCreate from './zip-create/copy';
import exifViewer from './exif-viewer/copy';
import textRedactor from './text-redactor/copy';
import packingSlip from './packing-slip/copy';
import purchaseOrder from './purchase-order/copy';
import expenseReport from './expense-report/copy';
import invoiceHours from './invoice-hours/copy';
import grayscaleImage from './grayscale-image/copy';
import sepiaFilter from './sepia-filter/copy';
import invertImage from './invert-image/copy';
import blurImage from './blur-image/copy';
import sharpenImage from './sharpen-image/copy';
import posterizeImage from './posterize-image/copy';
import thresholdImage from './threshold-image/copy';
import imageFlip from './image-flip/copy';
import imageRotate from './image-rotate/copy';
import roundedCorners from './rounded-corners/copy';
import circleCrop from './circle-crop/copy';
import imageBorder from './image-border/copy';
import imageSplit from './image-split/copy';
import imageCombine from './image-combine/copy';
import imageDimensions from './image-dimensions/copy';
import imageCompare from './image-compare/copy';
import imageViewer from './image-viewer/copy';
import imageToAscii from './image-to-ascii/copy';
import imageRedact from './image-redact/copy';
import imageToIco from './image-to-ico/copy';
import webcamPhoto from './webcam-photo/copy';
import memeGenerator from './meme-generator/copy';
import solarizeImage from './solarize-image/copy';
import gammaCorrection from './gamma-correction/copy';
import hueShift from './hue-shift/copy';
import vignetteEffect from './vignette-effect/copy';
import duotoneGenerator from './duotone-generator/copy';
import colorizeImage from './colorize-image/copy';
import imageColorBlindness from './image-color-blindness/copy';
import embossImage from './emboss-image/copy';
import edgeDetection from './edge-detection/copy';
import filmGrain from './film-grain/copy';
import imagePixelate from './image-pixelate/copy';
import halftoneGenerator from './halftone-generator/copy';
import photoToSketch from './photo-to-sketch/copy';
import imageEffects from './image-effects/copy';
import pdfDeletePages from './pdf-delete-pages/copy';
import pdfExtract from './pdf-extract/copy';
import pdfExtractOddEven from './pdf-extract-odd-even/copy';
import pdfReorder from './pdf-reorder/copy';
import pdfRotate from './pdf-rotate/copy';
import pdfReverse from './pdf-reverse/copy';
import pdfDuplicate from './pdf-duplicate/copy';
import pdfInterleave from './pdf-interleave/copy';
import pdfDeleteBlank from './pdf-delete-blank/copy';
import pdfPageNumbers from './pdf-page-numbers/copy';
import pdfBates from './pdf-bates/copy';
import pdfHeaderFooter from './pdf-header-footer/copy';
import pdfAddDate from './pdf-add-date/copy';
import pdfWatermark from './pdf-watermark/copy';
import pdfMargins from './pdf-margins/copy';
import pdfResize from './pdf-resize/copy';
import pdfCrop from './pdf-crop/copy';
import pdfNUp from './pdf-n-up/copy';
import pdfBooklet from './pdf-booklet/copy';
import pdfInspector from './pdf-inspector/copy';
import pdfPageCounter from './pdf-page-counter/copy';
import pdfPageDimensions from './pdf-page-dimensions/copy';
import pdfFonts from './pdf-fonts/copy';
import pdfAttachments from './pdf-attachments/copy';
import pdfVersion from './pdf-version/copy';
import pdfColorSpace from './pdf-color-space/copy';
import pdfSizeAnalyzer from './pdf-size-analyzer/copy';
import pdfWordCounter from './pdf-word-counter/copy';
import pdfRemoveMetadata from './pdf-remove-metadata/copy';
import pdfFlatten from './pdf-flatten/copy';
import pdfViewer from './pdf-viewer/copy';
import pdfPresentation from './pdf-presentation/copy';
import pdfScreenshot from './pdf-screenshot/copy';
import pdfCompare from './pdf-compare/copy';
import pdfToHtml from './pdf-to-html/copy';
import pdfToWebp from './pdf-to-webp/copy';
import textToPdf from './text-to-pdf/copy';
import pdfSign from './pdf-sign/copy';
import pdfAnnotate from './pdf-annotate/copy';
import pdfEditor from './pdf-editor/copy';
import audioConverter from './audio-converter/copy';
import audioTrimmer from './audio-trimmer/copy';
import audioVolume from './audio-volume/copy';
import normalizeAudio from './normalize-audio/copy';
import audioFade from './audio-fade/copy';
import reverseAudio from './reverse-audio/copy';
import stereoToMono from './stereo-to-mono/copy';
import audioSpeed from './audio-speed/copy';
import audioTempo from './audio-tempo/copy';
import audioPitch from './audio-pitch/copy';
import removeSilence from './remove-silence/copy';
import audioJoiner from './audio-joiner/copy';
import audioInspector from './audio-inspector/copy';
import audioWaveform from './audio-waveform/copy';
import audioSpectrogram from './audio-spectrogram/copy';
import toneGenerator from './tone-generator/copy';
import frequencySweep from './frequency-sweep/copy';
import dtmfGenerator from './dtmf-generator/copy';
import binauralBeats from './binaural-beats/copy';
import noiseGenerator from './noise-generator/copy';
import metronome from './metronome/copy';
import videoInspector from './video-inspector/copy';
import videoConverter from './video-converter/copy';
import videoRotate from './video-rotate/copy';
import videoResize from './video-resize/copy';
import videoCrop from './video-crop/copy';
import videoThumbnails from './video-thumbnails/copy';
import gifMaker from './gif-maker/copy';
import gifFrames from './gif-frames/copy';
import voiceRecorder from './voice-recorder/copy';
import webcamRecorder from './webcam-recorder/copy';
import screenRecorder from './screen-recorder/copy';
import ogImageMaker from './og-image-maker/copy';
import instagramPostImage from './instagram-post-image/copy';
import instagramStoryImage from './instagram-story-image/copy';
import linkedinBannerImage from './linkedin-banner-image/copy';
import linkedinPostImage from './linkedin-post-image/copy';
import xHeaderImage from './x-header-image/copy';
import xPostImage from './x-post-image/copy';
import youtubeBannerImage from './youtube-banner-image/copy';
import youtubeThumbnailImage from './youtube-thumbnail-image/copy';
import socialImageMaker from './social-image-maker/copy';
import socialImageResizer from './social-image-resizer/copy';
import profilePictureMaker from './profile-picture-maker/copy';
import browserMockup from './browser-mockup/copy';
import macosWindowFrame from './macos-window-frame/copy';
import windowsWindowFrame from './windows-window-frame/copy';
import laptopMockup from './laptop-mockup/copy';
import phoneMockup from './phone-mockup/copy';
import addTextToImage from './add-text-to-image/copy';
import addCaption from './add-caption/copy';
import codeToImage from './code-to-image/copy';
import batchImages from './batch-images/copy';
import batchResize from './batch-resize/copy';
import batchCrop from './batch-crop/copy';
import imageTransform from './image-transform/copy';
import contactSheet from './contact-sheet/copy';
import removeBackground from './remove-background/copy';
import greenScreenRemover from './green-screen-remover/copy';
import signatureExtractor from './signature-extractor/copy';
import pdfImages from './pdf-images/copy';
import faviconGenerator from './favicon-generator/copy';
import textFavicon from './text-favicon/copy';
import appIconGenerator from './app-icon-generator/copy';
import placeholderImage from './placeholder-image/copy';
import noiseTextureGenerator from './noise-texture-generator/copy';
import spriteSheetGenerator from './sprite-sheet-generator/copy';
import svgTools from './svg-tools/copy';
import svgInspector from './svg-inspector/copy';
import svgOptimizer from './svg-optimizer/copy';
import svgToPng from './svg-to-png/copy';
import fontInspector from './font-inspector/copy';
import fontPairing from './font-pairing/copy';
import pdfRestrict from './pdf-restrict/copy';
import docxToPdf from './docx-to-pdf/copy';
import harSanitizer from './har-sanitizer/copy';
import websiteDarkMode from './website-dark-mode/copy';
import compressPdfTo50kb from './compress-pdf-to-50kb/copy';
import compressPdfTo100kb from './compress-pdf-to-100kb/copy';
import compressPdfTo200kb from './compress-pdf-to-200kb/copy';
import compressPdfTo500kb from './compress-pdf-to-500kb/copy';
import unlockPdf from './unlock-pdf/copy';
import jpgToPdfUnder100kb from './jpg-to-pdf-under-100kb/copy';
import signatureResizer from './signature-resizer/copy';
import bulkQrGenerator from './bulk-qr-generator/copy';
import harViewer from './har-viewer/copy';
import gamepadTester from './gamepad-tester/copy';
import stickDriftTest from './stick-drift-test/copy';
import refreshRateTest from './refresh-rate-test/copy';
import reactionTimeTest from './reaction-time-test/copy';
import cpsTest from './cps-test/copy';
import deadPixelTest from './dead-pixel-test/copy';
import speakerTest from './speaker-test/copy';
import bionicReading from './bionic-reading/copy';
import speedReader from './speed-reader/copy';
import typingTest from './typing-test/copy';
import bcryptGenerator from './bcrypt-generator/copy';
import javascriptMinifier from './javascript-minifier/copy';
import javascriptFormatter from './javascript-formatter/copy';
import sortingVisualizer from './sorting-visualizer/copy';
import cubicBezier from './cubic-bezier/copy';
import clipPathGenerator from './clip-path-generator/copy';
import cssTriangle from './css-triangle/copy';
import cssLoaderGenerator from './css-loader-generator/copy';
import cssSwitchGenerator from './css-switch-generator/copy';
import cssCheckboxGenerator from './css-checkbox-generator/copy';
import glitchTextGenerator from './glitch-text-generator/copy';
import colorShades from './color-shades/copy';
import colorMixer from './color-mixer/copy';
import imageDithering from './image-dithering/copy';
import pixelSorting from './pixel-sorting/copy';
import fisheyeFilter from './fisheye-filter/copy';
import photoDateStamp from './photo-date-stamp/copy';
import averageColor from './average-color/copy';
import ringtoneMaker from './ringtone-maker/copy';
import mp3ToM4r from './mp3-to-m4r/copy';
import audioToVideo from './audio-to-video/copy';
import movieBarcode from './movie-barcode/copy';
import videoToAscii from './video-to-ascii/copy';
import spotifyWrapped from './spotify-wrapped/copy';
import netflixWrapped from './netflix-wrapped/copy';
import youtubeWrapped from './youtube-wrapped/copy';
import instagramUnfollowers from './instagram-unfollowers/copy';
import livePhotoToVideo from './live-photo-to-video/copy';
import livePhotoToGif from './live-photo-to-gif/copy';
import motionPhotoToVideo from './motion-photo-to-video/copy';
import thumbImpressionResizer from './thumb-impression-resizer/copy';
import mapsTimelineViewer from './maps-timeline-viewer/copy';
export const ENGLISH_COPY: Record<EnglishToolKey, ToolCopy> = {
  'pdf-to-text': pdfToText,
  base64,
  'url-encoder': urlEncoder,
  'html-entities': htmlEntities,
  'hex-encoder': hexEncoder,
  'base32-encoder': base32Encoder,
  'unicode-converter': unicodeConverter,
  'compound-interest': compoundInterest,
  'gradient-generator': gradientGenerator,
  'subnet-calculator': subnetCalculator,
  'cidr-splitter': cidrSplitter,
  'ip-range-to-cidr': ipRangeToCidr,
  'ipv6-calculator': ipv6Calculator,
  'ip-converter': ipConverter,
  'number-base-converter': numberBaseConverter,
  'timestamp-converter': timestampConverter,
  'cron-helper': cronHelper,
  'semver-calculator': semverCalculator,
  'chmod-calculator': chmodCalculator,
  'url-parser': urlParser,
  'query-string-parser': queryStringParser,
  'query-string-builder': queryStringBuilder,
  'user-agent': userAgent,
  'mime-lookup': mimeLookup,
  'http-status': httpStatus,
  'http-headers-reference': httpHeadersReference,
  'ascii-table': asciiTable,
  'git-commands': gitCommands,
  'regex-library': regexLibrary,
  'hash-generator': hashGenerator,
  'file-hash': fileHash,
  'jwt-decoder': jwtDecoder,
  'jwt-generator': jwtGenerator,
  'totp-generator': totpGenerator,
  'rsa-key-generator': rsaKeyGenerator,
  'key-pair-generator': keyPairGenerator,
  'ssh-key-generator': sshKeyGenerator,
  'request-code-generator': requestCodeGenerator,
  'curl-converter': curlConverter,
  'http-client': httpClient,
  'html-playground': htmlPlayground,
  'javascript-playground': javascriptPlayground,
  'html-to-pdf': htmlToPdf,
  'uuid-generator': uuidGenerator,
  'nanoid-generator': nanoidGenerator,
  'random-string': randomString,
  'mock-json': mockJson,
  'gitignore-generator': gitignoreGenerator,
  'git-branch-name': gitBranchName,
  'conventional-commit': conventionalCommit,
  'image-to-base64': imageToBase64,
  'loan-calculator': loanCalculator,
  'regex-tester': regexTester,
  'hex-viewer': hexViewer,
  'sql-insert-generator': sqlInsertGenerator,
  'css-minifier': cssMinifier,
  'html-minifier': htmlMinifier,
  'html-formatter': htmlFormatter,
  'sql-formatter': sqlFormatter,
  'sql-minifier': sqlMinifier,
  'xml-formatter': xmlFormatter,
  'xml-validator': xmlValidator,
  'yaml-formatter': yamlFormatter,
  'case-converter': caseConverter,
  'slug-generator': slugGenerator,
  rot13,
  'morse-code': morseCode,
  'regex-escape': regexEscape,
  'whitespace-visualizer': whitespaceVisualizer,
  'unicode-inspector': unicodeInspector,
  'url-cleaner': urlCleaner,
  'sql-in-clause': sqlInClause,
  'diff-checker': diffChecker,
  'word-counter': wordCounter,
  'character-counter': characterCounter,
  'sentence-counter': sentenceCounter,
  'paragraph-counter': paragraphCounter,
  'line-counter': lineCounter,
  'reading-time': readingTime,
  'text-analyzer': textAnalyzer,
  'sort-lines': sortLines,
  'remove-duplicate-lines': removeDuplicateLines,
  'remove-empty-lines': removeEmptyLines,
  'remove-extra-spaces': removeExtraSpaces,
  'trim-whitespace': trimWhitespace,
  'reverse-lines': reverseLines,
  'shuffle-lines': shuffleLines,
  'line-numbers': lineNumbers,
  'text-cleaner': textCleaner,
  'extract-emails': extractEmails,
  'extract-urls': extractUrls,
  'extract-phone-numbers': extractPhoneNumbers,
  'extract-numbers': extractNumbers,
  'find-replace': findReplace,
  'duplicate-word-finder': duplicateWordFinder,
  'repeated-phrase-finder': repeatedPhraseFinder,
  'smart-quotes': smartQuotes,
  'fancy-to-plain-text': fancyToPlainText,
  'markdown-preview': markdownPreview,
  'markdown-to-html': markdownToHtml,
  'html-to-markdown': htmlToMarkdown,
  'markdown-toc': markdownToc,
  'markdown-link-extractor': markdownLinkExtractor,
  'markdown-formatter': markdownFormatter,
  'markdown-diff': markdownDiff,
  'strip-html-tags': stripHtmlTags,
  'markdown-editor': markdownEditor,
  'binary-converter': binaryConverter,
  'github-url-parser': githubUrlParser,
  'json-formatter': jsonFormatter,
  'json-minifier': jsonMinifier,
  'json-validator': jsonValidator,
  'json-escape': jsonEscape,
  'json-unescape': jsonUnescape,
  'json-sort-keys': jsonSortKeys,
  'json-flatten': jsonFlatten,
  'json-unflatten': jsonUnflatten,
  'yaml-json': yamlJson,
  'json-path': jsonPath,
  'json-schema': jsonSchema,
  'json-to-typescript': jsonToTypescript,
  'json-diff': jsonDiff,
  'json-to-csv': jsonToCsv,
  'json-viewer': jsonViewer,
  'csv-to-json': csvToJson,
  'csv-formatter': csvFormatter,
  'csv-validator': csvValidator,
  'csv-delimiter-converter': csvDelimiterConverter,
  'csv-to-tsv': csvToTsv,
  'tsv-to-csv': tsvToCsv,
  'csv-merge-columns': csvMergeColumns,
  'csv-split-column': csvSplitColumn,
  'mock-csv': mockCsv,
  'csv-analyzer': csvAnalyzer,
  'csv-chart': csvChart,
  'csv-cleaner': csvCleaner,
  'csv-duplicates': csvDuplicates,
  'csv-missing': csvMissing,
  'csv-sort-filter': csvSortFilter,
  'statistics-calculator': statisticsCalculator,
  'standard-deviation': standardDeviation,
  'percentile-calculator': percentileCalculator,
  'regex-match-extractor': regexMatchExtractor,
  'regex-splitter': regexSplitter,
  'mock-data-generator': mockDataGenerator,
  'password-generator': passwordGenerator,
  'passphrase-generator': passphraseGenerator,
  'pin-generator': pinGenerator,
  'encrypt-text': encryptText,
  'cpc-calculator': cpcCalculator,
  'cpm-calculator': cpmCalculator,
  'ctr-calculator': ctrCalculator,
  'roas-calculator': roasCalculator,
  'conversion-rate': conversionRate,
  'utm-builder': utmBuilder,
  'markup-calculator': markupCalculator,
  'profit-margin': profitMargin,
  'break-even-calculator': breakEvenCalculator,
  'commission-calculator': commissionCalculator,
  'revenue-calculator': revenueCalculator,
  'mortgage-calculator': mortgageCalculator,
  'simple-interest': simpleInterest,
  'roi-calculator': roiCalculator,
  'salary-calculator': salaryCalculator,
  'freelance-rate-calculator': freelanceRateCalculator,
  'vat-calculator': vatCalculator,
  'amount-in-words': amountInWords,
  'octal-converter': octalConverter,
  'browser-info': browserInfo,
  'length-converter': lengthConverter,
  'weight-converter': weightConverter,
  'temperature-converter': temperatureConverter,
  'volume-converter': volumeConverter,
  'area-converter': areaConverter,
  'speed-converter': speedConverter,
  'bytes-converter': bytesConverter,
  'unit-converter': unitConverter,
  'resolution-calculator': resolutionCalculator,
  'pace-calculator': paceCalculator,
  'average-calculator': averageCalculator,
  'weighted-average': weightedAverage,
  'exponent-calculator': exponentCalculator,
  'factorial-calculator': factorialCalculator,
  'logarithm-calculator': logarithmCalculator,
  'modulo-calculator': moduloCalculator,
  'prime-checker': primeChecker,
  'gcd-lcm': gcdLcm,
  'fraction-calculator': fractionCalculator,
  'proportion-calculator': proportionCalculator,
  'ratio-calculator': ratioCalculator,
  'quadratic-solver': quadraticSolver,
  'roman-numerals': romanNumerals,
  'scientific-calculator': scientificCalculator,
  'number-to-words': numberToWords,
  'dice-roller': diceRoller,
  'random-number': randomNumber,
  'random-picker': randomPicker,
  'random-name': randomName,
  'random-color': randomColor,
  'percentage-calculator': percentageCalculator,
  'percentage-change': percentageChange,
  'discount-calculator': discountCalculator,
  'tip-calculator': tipCalculator,
  'split-bill': splitBill,
  'unit-price': unitPrice,
  'bmi-calculator': bmiCalculator,
  'calorie-calculator': calorieCalculator,
  'cagr-calculator': cagrCalculator,
  'inflation-calculator': inflationCalculator,
  'rule-of-72': ruleOf72,
  'savings-goal': savingsGoal,
  'sip-calculator': sipCalculator,
  'fuel-cost-calculator': fuelCostCalculator,
  'electricity-cost-calculator': electricityCostCalculator,
  'date-difference': dateDifference,
  'add-days': addDays,
  'age-calculator': ageCalculator,
  'working-days': workingDays,
  'week-number': weekNumber,
  'duration-calculator': durationCalculator,
  'time-calculator': timeCalculator,
  'iso-8601-formatter': iso8601Formatter,
  'relative-time': relativeTime,
  'countdown-timer': countdownTimer,
  'timer': timer,
  'stopwatch': stopwatch,
  'pomodoro-timer': pomodoroTimer,
  'bold-text-generator': boldTextGenerator,
  'italic-text-generator': italicTextGenerator,
  'cursive-text-generator': cursiveTextGenerator,
  'fancy-text-generator': fancyTextGenerator,
  'bubble-text': bubbleText,
  'small-caps-text': smallCapsText,
  'strikethrough-text': strikethroughText,
  'upside-down-text': upsideDownText,
  'extract-hashtags': extractHashtags,
  'extract-mentions': extractMentions,
  'hashtag-formatter': hashtagFormatter,
  'caption-formatter': captionFormatter,
  'social-character-counter': socialCharacterCounter,
  'thread-splitter': threadSplitter,
  'css-shadow': cssShadow,
  'text-shadow-generator': textShadowGenerator,
  'border-radius': borderRadius,
  'glassmorphism-generator': glassmorphismGenerator,
  'neumorphism-generator': neumorphismGenerator,
  'neo-brutalism-generator': neoBrutalismGenerator,
  'css-button-generator': cssButtonGenerator,
  'px-to-rem': pxToRem,
  'clamp-generator': clampGenerator,
  'type-scale': typeScale,
  'viewport-calculator': viewportCalculator,
  'spacing-calculator': spacingCalculator,
  'grid-calculator': gridCalculator,
  'golden-ratio': goldenRatio,
  'aspect-ratio': aspectRatio,
  'dpi-calculator': dpiCalculator,
  'contrast-checker': contrastChecker,
  'palette-generator': paletteGenerator,
  'lorem-ipsum': loremIpsum,
  'css-formatter': cssFormatter,
  'css-pattern-generator': cssPatternGenerator,
  'css-blob-generator': cssBlobGenerator,
  'background-generator': backgroundGenerator,
  'qr-generator': qrGenerator,
  'wifi-qr': wifiQr,
  'vcard-qr': vcardQr,
  'qr-scanner': qrScanner,
  'barcode-generator': barcodeGenerator,
  'ean-barcode': eanBarcode,
  'upc-barcode': upcBarcode,
  'invoice-generator': invoiceGenerator,
  'quote-generator': quoteGenerator,
  'proforma-invoice': proformaInvoice,
  'receipt-generator': receiptGenerator,
  'bill-generator': billGenerator,
  'credit-note': creditNote,
  'encrypt-file': encryptFile,
  'file-size-analyzer': fileSizeAnalyzer,
  'duplicate-files': duplicateFiles,
  'file-compare': fileCompare,
  'zip-tool': zipTool,
  'zip-create': zipCreate,
  'exif-viewer': exifViewer,
  'text-redactor': textRedactor,
  'packing-slip': packingSlip,
  'purchase-order': purchaseOrder,
  'expense-report': expenseReport,
  'invoice-hours': invoiceHours,
  'grayscale-image': grayscaleImage,
  'sepia-filter': sepiaFilter,
  'invert-image': invertImage,
  'blur-image': blurImage,
  'sharpen-image': sharpenImage,
  'posterize-image': posterizeImage,
  'threshold-image': thresholdImage,
  'image-flip': imageFlip,
  'image-rotate': imageRotate,
  'rounded-corners': roundedCorners,
  'circle-crop': circleCrop,
  'image-border': imageBorder,
  'image-split': imageSplit,
  'image-combine': imageCombine,
  'image-dimensions': imageDimensions,
  'image-compare': imageCompare,
  'image-viewer': imageViewer,
  'image-to-ascii': imageToAscii,
  'image-redact': imageRedact,
  'image-to-ico': imageToIco,
  'webcam-photo': webcamPhoto,
  'meme-generator': memeGenerator,
  'solarize-image': solarizeImage,
  'gamma-correction': gammaCorrection,
  'hue-shift': hueShift,
  'vignette-effect': vignetteEffect,
  'duotone-generator': duotoneGenerator,
  'colorize-image': colorizeImage,
  'image-color-blindness': imageColorBlindness,
  'emboss-image': embossImage,
  'edge-detection': edgeDetection,
  'film-grain': filmGrain,
  'image-pixelate': imagePixelate,
  'halftone-generator': halftoneGenerator,
  'photo-to-sketch': photoToSketch,
  'image-effects': imageEffects,
  'pdf-delete-pages': pdfDeletePages,
  'pdf-extract': pdfExtract,
  'pdf-extract-odd-even': pdfExtractOddEven,
  'pdf-reorder': pdfReorder,
  'pdf-rotate': pdfRotate,
  'pdf-reverse': pdfReverse,
  'pdf-duplicate': pdfDuplicate,
  'pdf-interleave': pdfInterleave,
  'pdf-delete-blank': pdfDeleteBlank,
  'pdf-page-numbers': pdfPageNumbers,
  'pdf-bates': pdfBates,
  'pdf-header-footer': pdfHeaderFooter,
  'pdf-add-date': pdfAddDate,
  'pdf-watermark': pdfWatermark,
  'pdf-margins': pdfMargins,
  'pdf-resize': pdfResize,
  'pdf-crop': pdfCrop,
  'pdf-n-up': pdfNUp,
  'pdf-booklet': pdfBooklet,
  'pdf-inspector': pdfInspector,
  'pdf-page-counter': pdfPageCounter,
  'pdf-page-dimensions': pdfPageDimensions,
  'pdf-fonts': pdfFonts,
  'pdf-attachments': pdfAttachments,
  'pdf-version': pdfVersion,
  'pdf-color-space': pdfColorSpace,
  'pdf-size-analyzer': pdfSizeAnalyzer,
  'pdf-word-counter': pdfWordCounter,
  'pdf-remove-metadata': pdfRemoveMetadata,
  'pdf-flatten': pdfFlatten,
  'pdf-viewer': pdfViewer,
  'pdf-presentation': pdfPresentation,
  'pdf-screenshot': pdfScreenshot,
  'pdf-compare': pdfCompare,
  'pdf-to-html': pdfToHtml,
  'pdf-to-webp': pdfToWebp,
  'text-to-pdf': textToPdf,
  'pdf-sign': pdfSign,
  'pdf-annotate': pdfAnnotate,
  'pdf-editor': pdfEditor,
  'audio-converter': audioConverter,
  'audio-trimmer': audioTrimmer,
  'audio-volume': audioVolume,
  'normalize-audio': normalizeAudio,
  'audio-fade': audioFade,
  'reverse-audio': reverseAudio,
  'stereo-to-mono': stereoToMono,
  'audio-speed': audioSpeed,
  'audio-tempo': audioTempo,
  'audio-pitch': audioPitch,
  'remove-silence': removeSilence,
  'audio-joiner': audioJoiner,
  'audio-inspector': audioInspector,
  'audio-waveform': audioWaveform,
  'audio-spectrogram': audioSpectrogram,
  'tone-generator': toneGenerator,
  'frequency-sweep': frequencySweep,
  'dtmf-generator': dtmfGenerator,
  'binaural-beats': binauralBeats,
  'noise-generator': noiseGenerator,
  'metronome': metronome,
  'video-inspector': videoInspector,
  'video-converter': videoConverter,
  'video-rotate': videoRotate,
  'video-resize': videoResize,
  'video-crop': videoCrop,
  'video-thumbnails': videoThumbnails,
  'gif-maker': gifMaker,
  'gif-frames': gifFrames,
  'voice-recorder': voiceRecorder,
  'webcam-recorder': webcamRecorder,
  'screen-recorder': screenRecorder,
  'og-image-maker': ogImageMaker,
  'instagram-post-image': instagramPostImage,
  'instagram-story-image': instagramStoryImage,
  'linkedin-banner-image': linkedinBannerImage,
  'linkedin-post-image': linkedinPostImage,
  'x-header-image': xHeaderImage,
  'x-post-image': xPostImage,
  'youtube-banner-image': youtubeBannerImage,
  'youtube-thumbnail-image': youtubeThumbnailImage,
  'social-image-maker': socialImageMaker,
  'social-image-resizer': socialImageResizer,
  'profile-picture-maker': profilePictureMaker,
  'browser-mockup': browserMockup,
  'macos-window-frame': macosWindowFrame,
  'windows-window-frame': windowsWindowFrame,
  'laptop-mockup': laptopMockup,
  'phone-mockup': phoneMockup,
  'add-text-to-image': addTextToImage,
  'add-caption': addCaption,
  'code-to-image': codeToImage,
  'batch-images': batchImages,
  'batch-resize': batchResize,
  'batch-crop': batchCrop,
  'image-transform': imageTransform,
  'contact-sheet': contactSheet,
  'remove-background': removeBackground,
  'green-screen-remover': greenScreenRemover,
  'signature-extractor': signatureExtractor,
  'pdf-images': pdfImages,
  'favicon-generator': faviconGenerator,
  'text-favicon': textFavicon,
  'app-icon-generator': appIconGenerator,
  'placeholder-image': placeholderImage,
  'noise-texture-generator': noiseTextureGenerator,
  'sprite-sheet-generator': spriteSheetGenerator,
  'svg-tools': svgTools,
  'svg-inspector': svgInspector,
  'svg-optimizer': svgOptimizer,
  'svg-to-png': svgToPng,
  'font-inspector': fontInspector,
  'font-pairing': fontPairing,
  'pdf-restrict': pdfRestrict,
  'docx-to-pdf': docxToPdf,
  'har-sanitizer': harSanitizer,
  'website-dark-mode': websiteDarkMode,
  'compress-pdf-to-50kb': compressPdfTo50kb,
  'compress-pdf-to-100kb': compressPdfTo100kb,
  'compress-pdf-to-200kb': compressPdfTo200kb,
  'compress-pdf-to-500kb': compressPdfTo500kb,
  'unlock-pdf': unlockPdf,
  'jpg-to-pdf-under-100kb': jpgToPdfUnder100kb,
  'signature-resizer': signatureResizer,
  'bulk-qr-generator': bulkQrGenerator,
  'har-viewer': harViewer,
  'gamepad-tester': gamepadTester,
  'stick-drift-test': stickDriftTest,
  'refresh-rate-test': refreshRateTest,
  'reaction-time-test': reactionTimeTest,
  'cps-test': cpsTest,
  'dead-pixel-test': deadPixelTest,
  'speaker-test': speakerTest,
  'bionic-reading': bionicReading,
  'speed-reader': speedReader,
  'typing-test': typingTest,
  'bcrypt-generator': bcryptGenerator,
  'javascript-minifier': javascriptMinifier,
  'javascript-formatter': javascriptFormatter,
  'sorting-visualizer': sortingVisualizer,
  'cubic-bezier': cubicBezier,
  'clip-path-generator': clipPathGenerator,
  'css-triangle': cssTriangle,
  'css-loader-generator': cssLoaderGenerator,
  'css-switch-generator': cssSwitchGenerator,
  'css-checkbox-generator': cssCheckboxGenerator,
  'glitch-text-generator': glitchTextGenerator,
  'color-shades': colorShades,
  'color-mixer': colorMixer,
  'image-dithering': imageDithering,
  'pixel-sorting': pixelSorting,
  'fisheye-filter': fisheyeFilter,
  'photo-date-stamp': photoDateStamp,
  'average-color': averageColor,
  'ringtone-maker': ringtoneMaker,
  'mp3-to-m4r': mp3ToM4r,
  'audio-to-video': audioToVideo,
  'movie-barcode': movieBarcode,
  'video-to-ascii': videoToAscii,
  'spotify-wrapped': spotifyWrapped,
  'netflix-wrapped': netflixWrapped,
  'youtube-wrapped': youtubeWrapped,
  'instagram-unfollowers': instagramUnfollowers,
  'live-photo-to-video': livePhotoToVideo,
  'live-photo-to-gif': livePhotoToGif,
  'motion-photo-to-video': motionPhotoToVideo,
  'thumb-impression-resizer': thumbImpressionResizer,
  'maps-timeline-viewer': mapsTimelineViewer,
};
